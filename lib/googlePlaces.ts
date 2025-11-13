import { PlacesSearchResponse, BarbershopSearchParams, PlaceResult } from '@/types/places';

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const PLACES_API_BASE_URL = 'https://maps.googleapis.com/maps/api/place';

export class GooglePlacesService {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || GOOGLE_PLACES_API_KEY || '';
    if (!this.apiKey) {
      throw new Error('Google Places API key is required');
    }
  }

  /**
   * Search for barbershops using Google Places Text Search API
   * @param params Search parameters including query, location, and radius
   * @returns Array of place results
   */
  async searchBarbershops(params: BarbershopSearchParams): Promise<PlaceResult[]> {
    const { query, lat, lng, radius = 5000 } = params;

    try {
      // Construct search query
      let searchQuery = query || 'barbershop';

      // Build URL with parameters
      const url = new URL(`${PLACES_API_BASE_URL}/textsearch/json`);
      url.searchParams.append('query', searchQuery);
      url.searchParams.append('key', this.apiKey);

      // Add location bias if coordinates provided
      if (lat && lng) {
        url.searchParams.append('location', `${lat},${lng}`);
        url.searchParams.append('radius', radius.toString());
      }

      // Add type filter for hair care establishments
      url.searchParams.append('type', 'hair_care');

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Google Places API error: ${response.status} ${response.statusText}`);
      }

      const data: PlacesSearchResponse = await response.json();

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        throw new Error(`Google Places API returned status: ${data.status}${data.error_message ? ` - ${data.error_message}` : ''}`);
      }

      return data.results || [];
    } catch (error) {
      console.error('Error searching barbershops:', error);
      throw error;
    }
  }

  /**
   * Search for nearby barbershops using Google Places Nearby Search API
   * @param lat Latitude
   * @param lng Longitude
   * @param radius Search radius in meters (default: 5000)
   * @returns Array of place results
   */
  async searchNearbyBarbershops(
    lat: number,
    lng: number,
    radius: number = 5000
  ): Promise<PlaceResult[]> {
    try {
      const url = new URL(`${PLACES_API_BASE_URL}/nearbysearch/json`);
      url.searchParams.append('location', `${lat},${lng}`);
      url.searchParams.append('radius', radius.toString());
      url.searchParams.append('type', 'hair_care');
      url.searchParams.append('keyword', 'barber');
      url.searchParams.append('key', this.apiKey);

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Google Places API error: ${response.status} ${response.statusText}`);
      }

      const data: PlacesSearchResponse = await response.json();

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        throw new Error(`Google Places API returned status: ${data.status}${data.error_message ? ` - ${data.error_message}` : ''}`);
      }

      return data.results || [];
    } catch (error) {
      console.error('Error searching nearby barbershops:', error);
      throw error;
    }
  }

  /**
   * Get photo URL for a place photo reference
   * @param photoReference Photo reference from Places API
   * @param maxWidth Maximum width of the photo (default: 400)
   * @returns Photo URL
   */
  getPhotoUrl(photoReference: string, maxWidth: number = 400): string {
    return `${PLACES_API_BASE_URL}/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${this.apiKey}`;
  }

  /**
   * Get place details by place ID
   * @param placeId Google Place ID
   * @returns Place details
   */
  async getPlaceDetails(placeId: string): Promise<PlaceResult> {
    try {
      const url = new URL(`${PLACES_API_BASE_URL}/details/json`);
      url.searchParams.append('place_id', placeId);
      url.searchParams.append('fields', 'place_id,name,formatted_address,geometry,rating,user_ratings_total,photos,opening_hours,formatted_phone_number,website,price_level,types');
      url.searchParams.append('key', this.apiKey);

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Google Places API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(`Google Places API returned status: ${data.status}${data.error_message ? ` - ${data.error_message}` : ''}`);
      }

      return data.result;
    } catch (error) {
      console.error('Error getting place details:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const googlePlacesService = new GooglePlacesService();
