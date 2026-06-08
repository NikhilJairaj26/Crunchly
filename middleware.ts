export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/recipes/create",
    "/recipes/edit/:path*",
    "/saved/:path*",
  ],
};