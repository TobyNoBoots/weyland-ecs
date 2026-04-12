import { Collection, DeleteResult, Filter, InsertOneResult, MongoClient, ObjectId, WithId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import sanitizeHtml from 'sanitize-html'
import { Category, Claim, User } from "./data.model";
import { v2 as cloudinary } from "cloudinary";

/**
 * Next.js route handlers and data-access helpers for users, categories, and claims backed by MongoDB.
 *
 * @author Max
 */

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

// Create the mongo client object
const client = new MongoClient(MONGO_URL);
const clientPromise = client.connect();

/**
 * Fetches all users with role `employee` from the database.
 *
 * @returns A JSON response containing `{ users: User[] }` with HTTP status 200.
 * Each user’s `_id` is serialized as a string.
 * @throws Rethrows database errors from the MongoDB driver.
 * @author Max
 */
export async function getUser() {
    const mongoClient = await clientPromise;

    let userArray: User[]
    try {
        // get JSON data from mongoDB Atlas
        userArray = await mongoClient.db(MONGO_DB_NAME).collection<User>(MONGO_COLLECTION_USER).find({ role: "employee" }).toArray(); // grab just the employees
        userArray.forEach((user: User) => user._id = user._id.toString());
    } catch (error: any) {
        throw error;
    }

    return NextResponse.json({ users: userArray }, { status: 200 });
}

/**
 * Deletes an employee user by MongoDB `_id` from the JSON body.
 *
 * @param request - Next.js request whose JSON body includes `_id` (employee ObjectId string).
 * @returns `NextResponse` with delete result (200), `{ error }` (404 if not found), or `{ error }` (500 on failure).
 * @author Max
 */
export async function deleteUser(request: NextRequest) {
    const mongoClient = await clientPromise;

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
    }
}

/**
 * Returns every claim category document from the database.
 *
 * @returns A JSON response containing `{ categories: Category[] }` with HTTP status 200.
 * Each category’s `_id` is serialized as a string.
 * @throws Rethrows database errors from the MongoDB driver.
 * @author Max
 */
export async function getCategories() {
    const mongoClient = await clientPromise;

    let categoryArray: Category[]
    try {
        // get JSON data from mongoDB Atlas
        categoryArray = await mongoClient.db(MONGO_DB_NAME).collection<Category>(MONGO_COLLECTION_CATEGORY).find().toArray();
        categoryArray.forEach((category: Category) => category._id = category._id.toString());
    } catch (error: any) {
        throw error;
    }

    return NextResponse.json({ categories: categoryArray }, { status: 200 });
}

/**
 * Deletes a category by `_id` only if it is not marked as a default category.
 *
 * @param request - Next.js request whose JSON body includes `_id` (category ObjectId string).
 * @returns The deleted document (200), `{ error }` (404 if missing or default), or `{ error }` (500 on failure).
 * @author Max
 */
export async function deleteCategory(request: NextRequest) {
    const mongoClient = await clientPromise;


    // select the category based on its object ID
    try {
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
    }


}

/**
 * Creates a new non-default category if the name is unique.
 *
 * @param request - Next.js request whose JSON body includes `name` (required). `default` is forced to `false`.
 * @returns `InsertOneResult` as JSON (200), or `{ error }` with 404/406/500 as appropriate.
 * @author Max
 */
export async function createCategory(request: NextRequest) {
    const mongoClient = await clientPromise;


    // create a category using the body of the response
    try {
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
    }
}

/**
 * Creates a new claim from multipart `FormData`, optionally uploading a receipt to Cloudinary.
 *
 * Required fields: `employee`, `date`, `description`, `category`, `amount`.
 * Travel claims require `startLocation`, `endLocation`, and `mileage`. Medical may include `faceHuggerExposure`.
 *
 * @param request - Next.js request with `FormData` body.
 * @returns `InsertOneResult` as JSON (200), or `{ error }` with 400/500 on validation or server errors.
 * @author Max
 */
export async function createClaim(request: NextRequest) {
    const mongoClient = await clientPromise;


    // create a claim using the form data
    try {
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
    }
}

/**
 * Returns all claim documents from the database.
 *
 * @returns A JSON response containing `{ claims: Claim[] }` with HTTP status 200.
 * Each claim’s `_id` is serialized as a string.
 * @throws Rethrows database errors from the MongoDB driver.
 * @author Max
 */
export async function getClaims() {
    const mongoClient = await clientPromise;


    let claimArray: Claim[]
    try {
        // get JSON data from mongoDB Atlas
        claimArray = await mongoClient.db(MONGO_DB_NAME).collection<Claim>(MONGO_COLLECTION_CLAIM).find().toArray();
        claimArray.forEach((claim: Claim) => claim._id = claim._id.toString());
    } catch (error: any) {
        throw error;
    }

    return NextResponse.json({ claims: claimArray }, { status: 200 });
}

/**
 * Updates a claim’s `status` and `updatedAt` timestamp.
 *
 * @param request - Next.js request whose JSON body includes `id` (claim ObjectId string) and `status`
 * (`pending` | `approved` | `rejected`).
 * @returns MongoDB `updateOne` result as JSON (200), or `{ error }` with 400/404/500 as appropriate.
 * @author Max
 */
export async function updateClaim(request: NextRequest) {
    const mongoClient = await clientPromise;


    try {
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
    }
}

/**
 * Returns claims filtered by a single `status` value.
 *
 * @param request - Next.js request whose JSON body includes `status` (`pending` | `approved` | `rejected`).
 * @returns A JSON response containing `{ claims: Claim[] }` with HTTP status 200, or `{ error }` with 400 if invalid.
 * @throws Rethrows database errors from the MongoDB driver.
 * @author Max
 */
export async function getClaimsByStatus(request: NextRequest) {
    const allowedStatuses = ["rejected", "approved", "pending"];
    const body: any = await request.json();
    const statusValue = sanitizeHtml(body.status);
    const userId = body.userId ? sanitizeHtml(body.userId) : null; // get the user id if it exists


    if (!allowedStatuses.includes(statusValue)) {
        return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }

    const mongoClient = await clientPromise;

    let claimArray: Claim[];

    try {

        let query: any = { status: statusValue };

        if (userId) {
            query.employee = userId;
        }

        // get filtered data from MongoDB Atlas
        claimArray = await mongoClient
            .db(MONGO_DB_NAME)
            .collection<Claim>(MONGO_COLLECTION_CLAIM)
            .find(query)
            .toArray();

        claimArray.forEach((claim: Claim) => {
            claim._id = claim._id.toString();
        });

    } catch (error: any) {
        throw error;
    }

    return NextResponse.json({ claims: claimArray }, { status: 200 });
}

export async function getClaimsByUser(request: NextRequest) {
    const mongoClient = await clientPromise;

    try {
        const body: any = await request.json();
        // look for userId in the request
        const userId = sanitizeHtml(body.userId);

        if (!userId) {
            return NextResponse.json({ error: "User ID is required" }, { status: 400 });
        }

        let claimArray: Claim[];

        // search the employee field in mongodb using the userId provided
        claimArray = await mongoClient.db(MONGO_DB_NAME).collection<Claim>(MONGO_COLLECTION_CLAIM).find({ employee: userId }).toArray();

        claimArray.forEach((claim: Claim) => {
            claim._id = claim._id.toString();
        });

        return NextResponse.json({ claims: claimArray }, { status: 200 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// query the database and return report chart data grouped by category
// optional filters: startDate and endDate based on createdAt
/**
 * Aggregates total claim amounts grouped by category for reporting charts.
 *
 * Optional JSON body fields `startDate` and `endDate` (ISO date strings `YYYY-MM-DD`) filter by `createdAt`
 * (inclusive start-of-day UTC through inclusive end-of-day UTC).
 *
 * @param request - Next.js request with optional JSON `{ startDate?, endDate? }`.
 * @returns A JSON response `{ chartData: Array<{ name: string; value: number }> }` with HTTP status 200,
 * or `{ error }` with 400/500 on invalid dates or server errors.
 * @author Max
 */
export async function getClaimTotalByCategory(request: NextRequest) {
    const mongoClient = await clientPromise;


    try {
        const body: any = await request.json();
        const startDate = body?.startDate ? sanitizeHtml(body.startDate) : "";
        const endDate = body?.endDate ? sanitizeHtml(body.endDate) : "";

        // build optional date-range filter
        const matchFilter: any = {};

        if (startDate || endDate) {
            matchFilter.createdAt = {};

            if (startDate) {
                const parsedStartDate = new Date(`${startDate}T00:00:00.000Z`);
                if (isNaN(parsedStartDate.getTime())) {
                    return NextResponse.json({ error: "Invalid startDate value" }, { status: 400 });
                }
                matchFilter.createdAt.$gte = parsedStartDate;
            }

            if (endDate) {
                const parsedEndDate = new Date(`${endDate}T23:59:59.999Z`);
                if (isNaN(parsedEndDate.getTime())) {
                    return NextResponse.json({ error: "Invalid endDate value" }, { status: 400 });
                }
                matchFilter.createdAt.$lte = parsedEndDate;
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
                    // group by category and get the sum of claim amounts
                    $group: {
                        _id: "$category",
                        totalAmount: { $sum: "$amount" }
                    }
                },
                {
                    // format the output for charting
                    $project: {
                        _id: 0,
                        name: "$_id",
                        value: { $round: ["$totalAmount", 2] }
                    }
                },
                {
                    $sort: { name: 1 }
                }
            ])
            .toArray();

        return NextResponse.json({ chartData: result }, { status: 200 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}