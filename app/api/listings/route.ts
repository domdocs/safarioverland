import { NextRequest, NextResponse } from "next/server"
import { getListings, type DirectoryListing } from "@/lib/listings"
import { requireAdminAuth } from "@/lib/admin-auth"

function toPublicListing(listing: DirectoryListing) {
  const {
    contact_email: _email,
    contact_phone: _phone,
    contact_name: _contactName,
    editor_notes: _editorNotes,
    ...publicFields
  } = listing
  return publicFields
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get("category") || undefined
    const region = searchParams.get("region") || undefined
    const country = searchParams.get("country") || undefined
    const featuredParam = searchParams.get("featured")
    const featured = featuredParam === "true" ? true : undefined
    const requestedStatus = searchParams.get("status") || undefined
    const page = parseInt(searchParams.get("page") || "1", 10)
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "10", 10) || 10, 1), 100)
    const offset = (Math.max(page || 1, 1) - 1) * limit

    const wantsNonPublicStatus = Boolean(requestedStatus && requestedStatus !== "approved")
    if (wantsNonPublicStatus) {
      const denied = requireAdminAuth(request)
      if (denied) return denied

      const listings = await getListings({
        category,
        region,
        country,
        featured,
        status: requestedStatus,
        limit,
        offset,
      })

      return NextResponse.json(listings, {
        headers: { "Cache-Control": "no-store" },
      })
    }

    const listings = await getListings({
      category,
      region,
      country,
      featured,
      status: "approved",
      limit,
      offset,
    })

    return NextResponse.json(listings.map(toPublicListing))
  } catch (error) {
    console.error("Error fetching listings:", error)
    return NextResponse.json(
      { error: "Failed to fetch listings" },
      { status: 500 },
    )
  }
}
