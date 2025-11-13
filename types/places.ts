// Google Places API Types

export interface PlacePhoto {
  photo_reference: string;
  height: number;
  width: number;
  html_attributions?: string[];
}

export interface PlaceGeometry {
  location: {
    lat: number;
    lng: number;
  };
  viewport?: {
    northeast: {
      lat: number;
      lng: number;
    };
    southwest: {
      lat: number;
      lng: number;
    };
  };
}

export interface PlaceOpeningHours {
  open_now?: boolean;
  periods?: Array<{
    close?: {
      day: number;
      time: string;
    };
    open: {
      day: number;
      time: string;
    };
  }>;
  weekday_text?: string[];
}

export interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address?: string;
  vicinity?: string;
  geometry: PlaceGeometry;
  rating?: number;
  user_ratings_total?: number;
  photos?: PlacePhoto[];
  opening_hours?: PlaceOpeningHours;
  business_status?: string;
  price_level?: number;
  types?: string[];
  formatted_phone_number?: string;
  website?: string;
}

export interface PlacesSearchResponse {
  results: PlaceResult[];
  status: string;
  error_message?: string;
  next_page_token?: string;
}

export interface BarbershopSearchParams {
  query?: string;
  lat?: number;
  lng?: number;
  radius?: number;
  type?: string;
}
