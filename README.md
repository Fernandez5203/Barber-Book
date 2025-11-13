# Barber-Book

A Next.js application for finding and booking barbershops using Google Places API.

## Features

- 🔍 Search for barbershops by name or location
- 📍 Location-based nearby search
- ⭐ View ratings and reviews
- 📸 Browse barbershop photos
- ⏰ Check opening hours

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- Google Cloud Platform account with Places API enabled

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Barber-Book
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure Google Places API**

   a. Go to [Google Cloud Console](https://console.cloud.google.com/)

   b. Create a new project or select an existing one

   c. Enable the following APIs:
      - Places API
      - Maps JavaScript API
      - Geocoding API (optional)

   d. Create credentials (API Key):
      - Go to "APIs & Services" → "Credentials"
      - Click "Create Credentials" → "API Key"
      - Copy the generated API key

   e. (Recommended) Restrict your API key:
      - Click on the API key to edit
      - Under "API restrictions", select "Restrict key"
      - Choose the APIs you enabled above
      - Under "Application restrictions", set appropriate restrictions for your use case

4. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and add your Google Places API key:
   ```
   GOOGLE_PLACES_API_KEY=your_actual_api_key_here
   ```

5. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## API Endpoints

### Search Barbershops

**Endpoint:** `GET /api/search-barbershops`

**Query Parameters:**
- `query` (optional): Search term (e.g., "modern barbershop", "haircut")
- `lat` (optional): Latitude for location-based search
- `lng` (optional): Longitude for location-based search (required if `lat` is provided)
- `radius` (optional): Search radius in meters (default: 5000, max: 50000)

**Examples:**

```bash
# Search by query
curl "http://localhost:3000/api/search-barbershops?query=modern+barbershop"

# Search nearby with coordinates
curl "http://localhost:3000/api/search-barbershops?lat=40.7128&lng=-74.0060&radius=3000"

# Combined search (query + location)
curl "http://localhost:3000/api/search-barbershops?query=haircut&lat=40.7128&lng=-74.0060"
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "results": [
    {
      "place_id": "ChIJ...",
      "name": "Modern Barbershop",
      "formatted_address": "123 Main St, New York, NY 10001",
      "geometry": {
        "location": {
          "lat": 40.7128,
          "lng": -74.0060
        }
      },
      "rating": 4.5,
      "user_ratings_total": 120,
      "photos": [...],
      "photoUrl": "https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=...",
      "opening_hours": {
        "open_now": true
      }
    }
  ]
}
```

## Project Structure

```
Barber-Book/
├── app/
│   └── api/
│       └── search-barbershops/
│           └── route.ts          # Barbershop search API endpoint
├── hooks/
│   └── use-debounce.ts           # Debounce hook for search input
├── lib/
│   └── googlePlaces.ts           # Google Places API service
├── types/
│   └── places.ts                 # TypeScript type definitions
├── .env.example                  # Environment variable template
└── README.md                     # This file
```

## Development

### Using the Debounce Hook

The project includes a custom `useDebounce` hook for optimizing search input:

```typescript
import { useDebounce } from '@/hooks/use-debounce';

function SearchComponent() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    // Perform search with debouncedSearchTerm
  }, [debouncedSearchTerm]);
}
```

### Google Places Service

The `GooglePlacesService` class provides methods for:

- `searchBarbershops()` - Text-based search
- `searchNearbyBarbershops()` - Location-based nearby search
- `getPlaceDetails()` - Get detailed information about a place
- `getPhotoUrl()` - Generate photo URLs from photo references

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_PLACES_API_KEY` | Google Places API key | Yes |

## Error Handling

The API handles various error scenarios:

- Missing or invalid API key
- Invalid coordinates (lat/lng)
- Invalid radius values
- Google Places API errors
- Network errors

Errors return appropriate HTTP status codes and descriptive messages.

## Security Notes

- Never commit `.env.local` or `.env` files to version control
- Restrict your Google API key to only the necessary APIs
- Consider implementing rate limiting in production
- Add request authentication for production use
- Use environment-specific API keys (development vs. production)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

[Your License Here]

## Support

For issues and questions, please open an issue in the GitHub repository.
