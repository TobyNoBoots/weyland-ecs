/**
 * Site header displaying the Weyland-Yutani branding image.
 *
 * @author Max
 */
export default function Header() {
    return (
        <header className="w-full bg-white py-1 flex justify-center border-b border-gray-300">
            <img src="/images/weyland.png" className="h-30 w-auto object-contain" />
        </header>
    );
}