import { NextRequest, NextResponse } from 'next/server';
import { googlePlacesService } from '@/lib/googlePlaces';
import { BarbershopSearchParams } from '@/types/places';

/**
 * GET /api/search-barbershops
 *
 * Search for barbershops using Google Places API
 *
 * Query parameters:
 * - query: Search term (optional, defaults to "barbershop")
 * - lat: Latitude for location-based search (optional)
 * - lng: Longitude for location-based search (optional)
 * - radius: Search radius in meters (optional, defaults to 5000)
 *
 * Examples:
 * - /api/search-barbershops?query=modern+barbershop&lat=40.7128&lng=-74.0060
 * - /api/search-barbershops?lat=40.7128&lng=-74.0060&radius=3000
 * - /api/search-barbershops?query=haircut
 */
export async function GET(request: NextRequest) {
  try {
    // Extract search parameters
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('query') || undefined;
    const latStr = searchParams.get('lat');
    const lngStr = searchParams.get('lng');
    const radiusStr = searchParams.get('radius');

    // Parse numeric parameters
    const lat = latStr ? parseFloat(latStr) : undefined;
    const lng = lngStr ? parseFloat(lngStr) : undefined;
    const radius = radiusStr ? parseInt(radiusStr, 10) : 5000;

    // Validate coordinates if provided
    if ((lat && !lng) || (!lat && lng)) {
      return NextResponse.json(
        { error: 'Both lat and lng must be provided together' },
        { status: 400 }
      );
    }

    if (lat !== undefined && (isNaN(lat) || lat < -90 || lat > 90)) {
      return NextResponse.json(
        { error: 'Invalid latitude value. Must be between -90 and 90' },
        { status: 400 }
      );
    }

    if (lng !== undefined && (isNaN(lng) || lng < -180 || lng > 180)) {
      return NextResponse.json(
        { error: 'Invalid longitude value. Must be between -180 and 180' },
        { status: 400 }
      );
    }

    if (isNaN(radius) || radius <= 0 || radius > 50000) {
      return NextResponse.json(
        { error: 'Invalid radius value. Must be between 1 and 50000 meters' },
        { status: 400 }
      );
    }

    // Build search parameters
    const searchOptions: BarbershopSearchParams = {
      query,
      lat,
      lng,
      radius,
    };

    // Perform search using Google Places API
    let results;
    if (lat && lng && !query) {
      // If only coordinates provided, use nearby search for better results
      results = await googlePlacesService.searchNearbyBarbershops(lat, lng, radius);
    } else {
      // Otherwise use text search
      results = await googlePlacesService.searchBarbershops(searchOptions);
    }

    // Enhance results with photo URLs
    const enhancedResults = results.map((place) => ({
      ...place,
      photoUrl: place.photos?.[0]?.photo_reference
        ? googlePlacesService.getPhotoUrl(place.photos[0].photo_reference)
        : null,
    }));

    return NextResponse.json({
      success: true,
      count: enhancedResults.length,
      results: enhancedResults,
    });
  } catch (error) {
    console.error('Error in search-barbershops API:', error);

    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          {
            error: 'API configuration error. Please check server configuration.',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
          },
          { status: 500 }
        );
      }

      if (error.message.includes('Google Places API')) {
        return NextResponse.json(
          {
            error: 'Failed to fetch barbershop data',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
          },
          { status: 502 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Internal server error occurred while searching barbershops' },
      { status: 500 }
    );
  }
}
