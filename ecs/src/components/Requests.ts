import { Collection, DeleteResult, Filter, InsertOneResult, MongoClient, ObjectId, WithId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import sanitizeHtml from 'sanitize-html'
import { Category, Claim, User } from "./data.model";
import fs from "fs";
import path from "path";
import { v2 as cloudinary } from "cloudinary";


// MongoDB constants
const MONGO_URL: string = process.env.MONGODB_URI || "mongodb://mongo:27017";
const MONGO_DB_NAME: string = "ECS";
const MONGO_COLLECTION_USER: string = "user";
const MONGO_COLLECTION_CATEGORY: string = "category";
const MONGO_COLLECTION_CLAIM: string = "claim";

// Cloudinary config
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!,
});


export async function getUser() {
    // construct mongoclient
    let mongoClient: MongoClient = new MongoClient(MONGO_URL);

    let userArray: User[]
    try {
        await mongoClient.connect();
        // get JSON data from mongoDB Atlas
        userArray = await mongoClient.db(MONGO_DB_NAME).collection<User>(MONGO_COLLECTION_USER).find({ role: "employee" }).toArray(); // grab just the employees
        userArray.forEach((user: User) => user._id = user._id.toString());
    } catch (error: any) {
        throw error;
    } finally {
        // close the connection
        mongoClient.close()
    }
    return NextResponse.json({ users: userArray }, { status: 200 });
}

export async function deleteUser(request: NextRequest) {

    // construct mongoclient
    let mongoClient: MongoClient = new MongoClient(MONGO_URL);
    try {
        // grab the employeeID from the request body
        const body: any = await request.json();
        let employeeID: ObjectId = new ObjectId(sanitizeHtml(body._id));

        let userCollection: Collection<User> = mongoClient.db(MONGO_DB_NAME).collection<User>(MONGO_COLLECTION_USER);
        let selector: Object = { "_id": employeeID };
        let result: DeleteResult = await userCollection.deleteOne(selector);

        // check if deleted correctly
        if (result.deletedCount <= 0) {
            return NextResponse.json({ error: "No employee found with that ID" }, { status: 404 });
        } else {
            // status code for deleted
            return NextResponse.json(result, { status: 200 });
        }
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    } finally {
        mongoClient.close();
    }
}

// query the database and return all catagories
export async function getCategories() {
    let mongoClient: MongoClient = new MongoClient(MONGO_URL);

    let categoryArray: Category[]
    try {
        await mongoClient.connect();
        // get JSON data from mongoDB Atlas
        categoryArray = await mongoClient.db(MONGO_DB_NAME).collection<Category>(MONGO_COLLECTION_CATEGORY).find().toArray();
        categoryArray.forEach((category: Category) => category._id = category._id.toString());
    } catch (error: any) {
        throw error;
    } finally {
        // close the connection
        mongoClient.close()
    }
    return NextResponse.json({ categories: categoryArray }, { status: 200 });
}


// query the database and delete the requested category by it's object ID
export async function deleteCategory(request: NextRequest) {
    let mongoClient: MongoClient = new MongoClient(MONGO_URL);

    // select the category based on its object ID
    try {
        await mongoClient.connect();
        // grab the category ID from the request body
        const body: any = await request.json();
        let categoryID: ObjectId = new ObjectId(sanitizeHtml(body._id));

        let categoryCollection: Collection<Category> = mongoClient.db(MONGO_DB_NAME).collection<Category>(MONGO_COLLECTION_CATEGORY);

        // delete only if id exists and category is not a default
        let result: WithId<Category> | null = await categoryCollection.findOneAndDelete({ "_id": categoryID, "default": false })

        // check if deleted correctly
        if (result == null) {
            return NextResponse.json({ error: "No Category found with that ID, or category is default" }, { status: 404 });
        } else {
            // status code for deleted
            return NextResponse.json(result, { status: 200 });
        }
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    } finally {
        mongoClient.close();
    }


}

export async function createCategory(request: NextRequest) {
    let mongoClient: MongoClient = new MongoClient(MONGO_URL);

    // create a category using the body of the response
    try {
        await mongoClient.connect();
        const body: any = await request.json();

        if (body.name == "") {
            return NextResponse.json({ error: "Category Name is required" }, { status: 404 });
        }

        body.name = sanitizeHtml(body.name);
        // hard code the default parameter to false
        body.default = false;

        let search: Category | null = await mongoClient.db(MONGO_DB_NAME).collection<Category>(MONGO_COLLECTION_CATEGORY).findOne({ name: body.name });

        if (search != null) {
            return NextResponse.json({ error: "A Category already exists with that name" }, { status: 406 });
        }

        let result: InsertOneResult = await mongoClient.db(MONGO_DB_NAME).collection<Category>(MONGO_COLLECTION_CATEGORY).insertOne(body);

        return NextResponse.json(result, { status: 200 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    } finally {
        mongoClient.close();
    }
}

// function to submit a claim
export async function createClaim(request: NextRequest) {
    let mongoClient: MongoClient = new MongoClient(MONGO_URL);

    // create a claim using the form data
    try {
        await mongoClient.connect();
        const formData: FormData = await request.formData();

        // extract the formdata fields
        const employee = formData.get("employee") as string;
        const date = formData.get("date") as string;
        const description = formData.get("description") as string;
        const category = formData.get("category") as string;
        const amount = formData.get("amount") as string;
        const file = formData.get("receipt") as File | null;

        // optional fields
        const startLocation = formData.get("startLocation") as string;
        const endLocation = formData.get("endLocation") as string;
        const mileage = formData.get("mileage") as string;
        const faceHuggerExposure = formData.get("faceHuggerExposure") as string;

        // check the request for the correct values
        if (!employee || !date || !description || !category || !amount) {
            return NextResponse.json(
                { error: "Request is missing parameters." },
                { status: 400 }
            );
        }

        // file upload handling
        let imageUrl = "placeholder";

        // check if the file is being recieved
        if (file && file.size > 0) {
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);

            const uploadResponse = await new Promise<any>((resolve, reject) => {
                cloudinary.uploader.upload_stream(
                    { folder: "receipts" },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                ).end(buffer);
            });

            imageUrl = uploadResponse.secure_url;
        }

        const newClaim: Partial<Claim> = {
            employee: sanitizeHtml(employee),
            date: sanitizeHtml(date),
            description: sanitizeHtml(description),
            category: sanitizeHtml(category),
            amount: parseFloat(amount),
            receipt: imageUrl,
            status: "pending",
            createdAt: new Date(),
            updatedAt: new Date(),
        }

        // for travel: handle start location, end location, and mileage(km)
        if (category.toLowerCase() === "travel") {
            if (!startLocation || !endLocation || !mileage) {
                return NextResponse.json(
                    { error: "Travel claims require Start, End, and Mileage." },
                    { status: 400 }
                );
            }

            newClaim.startLocation = sanitizeHtml(startLocation);
            newClaim.endLocation = sanitizeHtml(endLocation);
            newClaim.mileage = parseFloat(mileage);
        }

        // for medical: handle facehugger exposure
        if (category.toLowerCase() === "medical") {
            newClaim.faceHuggerExposure = faceHuggerExposure === "true";
        }

        let result: InsertOneResult = await mongoClient.db(MONGO_DB_NAME).collection<Claim>(MONGO_COLLECTION_CLAIM).insertOne(newClaim as Claim);
        return NextResponse.json(result, { status: 200 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    } finally {
        mongoClient.close();
    }
}

// query the database and return all claims
export async function getClaims() {
    let mongoClient: MongoClient = new MongoClient(MONGO_URL);

    let claimArray: Claim[]
    try {
        await mongoClient.connect();
        // get JSON data from mongoDB Atlas
        claimArray = await mongoClient.db(MONGO_DB_NAME).collection<Claim>(MONGO_COLLECTION_CLAIM).find().toArray();
        claimArray.forEach((claim: Claim) => claim._id = claim._id.toString());
    } catch (error: any) {
        throw error;
    } finally {
        // close the connection
        mongoClient.close()
    }
    return NextResponse.json({ claims: claimArray }, { status: 200 });
}

// update a claims status
export async function updateClaim(request: NextRequest) {
    let mongoClient: MongoClient = new MongoClient(MONGO_URL);

    try {
        await mongoClient.connect();
        const body: any = await request.json();
        const allowedStatuses = ["pending", "approved", "rejected"];


        // check the request for the correct values
        if (body.id == "" || body.status == "") {
            return NextResponse.json({ error: "Request is missing parameters. Please check input." }, { status: 404 });
        }

        if (!allowedStatuses.includes(body.status)) {
            return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
        }

        body.id = sanitizeHtml(body.id);
        body.status = sanitizeHtml(body.status);

        const result = await mongoClient
            .db(MONGO_DB_NAME)
            .collection<Claim>(MONGO_COLLECTION_CLAIM)
            .updateOne(
                { _id: new ObjectId(body.id) },
                {
                    $set: {
                        status: body.status,
                        updatedAt: new Date(),
                    }
                }
            );

        return NextResponse.json(result, { status: 200 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    } finally {
        mongoClient.close();
    }
}

// query the database and return all claims by status
export async function getClaimsByStatus(request: NextRequest) {
    const allowedStatuses = ["rejected", "approved", "pending"];

    const body: any = await request.json();
    body.status = sanitizeHtml(body.status);


    if (!allowedStatuses.includes(body.status)) {
        return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }

    let mongoClient: MongoClient = new MongoClient(MONGO_URL);

    let claimArray: Claim[];

    try {
        await mongoClient.connect();

        // get filtered data from MongoDB Atlas
        claimArray = await mongoClient
            .db(MONGO_DB_NAME)
            .collection<Claim>(MONGO_COLLECTION_CLAIM)
            .find({ status: body.status })
            .toArray();

        claimArray.forEach((claim: Claim) => {
            claim._id = claim._id.toString();
        });

    } catch (error: any) {
        throw error;
    } finally {
        // close the connection
        await mongoClient.close();
    }

    return NextResponse.json({ claims: claimArray }, { status: 200 });
}

// query the database and return the total claim amount for a category
// optional filters: startDate and endDate based on createdAt
export async function getClaimTotalByCategory(request: NextRequest) {
    let mongoClient: MongoClient = new MongoClient(MONGO_URL);

    try {
        await mongoClient.connect();
        const body: any = await request.json();

        // ensure category parameter exists
        if (body.category == "") {
            return NextResponse.json({ error: "Category is required" }, { status: 400 });
        }

        body.category = sanitizeHtml(body.category);

        // build the match filter for the category and optional date range
        let matchFilter: any = { category: body.category };

        // add date filtering if startDate or endDate are provided
        if (body.startDate || body.endDate) {
            matchFilter.createdAt = {};

            // filter claims created on or after startDate
            if (body.startDate) {
                matchFilter.createdAt.$gte = new Date(sanitizeHtml(body.startDate));
            }

            // filter claims created on or before endDate
            if (body.endDate) {
                matchFilter.createdAt.$lte = new Date(sanitizeHtml(body.endDate));
            }
        }

        let result = await mongoClient
            .db(MONGO_DB_NAME)
            .collection<Claim>(MONGO_COLLECTION_CLAIM)
            .aggregate([
                {
                    // match documents using the constructed filter
                    $match: matchFilter
                },
                {
                    // group by category and get the sum of the claim amounts
                    $group: {
                        _id: "$category",
                        totalAmount: { $sum: "$amount" }
                    }
                },
                {
                    // remove _id from the output and round the total to 2 decimal places
                    $project: {
                        _id: 0,
                        totalAmount: { $round: ["$totalAmount", 2] }
                    }
                }
            ])
            .toArray();

        // if results exist return the total, otherwise return 0
        const total = result.length > 0 ? result[0].totalAmount : 0;

        return NextResponse.json({ category: body.category, totalAmount: total }, { status: 200 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    } finally {
        // close the connection
        mongoClient.close();
    }
}