/** BookingRequest */
export interface BookingRequest {
  /** Destination Id */
  destination_id: number;
  /** Customer Name */
  customer_name: string;
  /** Customer Email */
  customer_email: string;
  /** Customer Phone */
  customer_phone?: string | null;
  /**
   * Check In Date
   * @format date
   */
  check_in_date: string;
  /**
   * Check Out Date
   * @format date
   */
  check_out_date: string;
  /** Number Of Travelers */
  number_of_travelers: number;
  /** Special Requests */
  special_requests?: string | null;
}

/** BookingResponse */
export interface BookingResponse {
  /** Id */
  id: number;
  /** Booking Reference */
  booking_reference: string;
  /** Destination Id */
  destination_id: number;
  /** Destination Name */
  destination_name: string;
  /** Customer Name */
  customer_name: string;
  /** Customer Email */
  customer_email: string;
  /** Customer Phone */
  customer_phone: string | null;
  /**
   * Check In Date
   * @format date
   */
  check_in_date: string;
  /**
   * Check Out Date
   * @format date
   */
  check_out_date: string;
  /** Number Of Travelers */
  number_of_travelers: number;
  /** Total Nights */
  total_nights: number;
  /** Price Per Night */
  price_per_night: number;
  /** Total Amount */
  total_amount: number;
  /** Payment Status */
  payment_status: string;
  /** Special Requests */
  special_requests: string | null;
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
}

/** CategoryResponse */
export interface CategoryResponse {
  /** Categories */
  categories: string[];
}

/** CountryResponse */
export interface CountryResponse {
  /** Countries */
  countries: string[];
}

/** Destination */
export interface Destination {
  /** Id */
  id: number;
  /** Name */
  name: string;
  /** Location */
  location: string;
  /** Country */
  country: string;
  /** Description */
  description: string | null;
  /** Price Per Night */
  price_per_night: number;
  /** Image Url */
  image_url: string | null;
  /** Rating */
  rating: number;
  /** Category */
  category: string | null;
  /** Amenities */
  amenities?: string[] | null;
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
  /**
   * Updated At
   * @format date-time
   */
  updated_at: string;
}

/** DestinationListResponse */
export interface DestinationListResponse {
  /** Destinations */
  destinations: Destination[];
  /** Total */
  total: number;
  /** Page */
  page: number;
  /** Page Size */
  page_size: number;
}

/** HTTPValidationError */
export interface HTTPValidationError {
  /** Detail */
  detail?: ValidationError[];
}

/** HealthResponse */
export interface HealthResponse {
  /** Status */
  status: string;
}

/** PaymentConfirmRequest */
export interface PaymentConfirmRequest {
  /** Booking Id */
  booking_id: number;
  /** Card Number */
  card_number: string;
  /** Card Holder */
  card_holder: string;
}

/** PaymentConfirmResponse */
export interface PaymentConfirmResponse {
  /** Success */
  success: boolean;
  /** Booking Reference */
  booking_reference: string;
  /** Message */
  message: string;
}

/** ValidationError */
export interface ValidationError {
  /** Location */
  loc: (string | number)[];
  /** Message */
  msg: string;
  /** Error Type */
  type: string;
}

export type CheckHealthData = HealthResponse;

export type CreateBookingData = BookingResponse;

export type CreateBookingError = HTTPValidationError;

export type ConfirmPaymentData = PaymentConfirmResponse;

export type ConfirmPaymentError = HTTPValidationError;

export interface GetBookingByReferenceParams {
  /** Booking Reference */
  bookingReference: string;
}

export type GetBookingByReferenceData = BookingResponse;

export type GetBookingByReferenceError = HTTPValidationError;

export interface ListDestinationsParams {
  /**
   * Page
   * @min 1
   * @default 1
   */
  page?: number;
  /**
   * Page Size
   * @min 1
   * @max 100
   * @default 20
   */
  page_size?: number;
  /** Search */
  search?: string | null;
  /** Category */
  category?: string | null;
  /** Country */
  country?: string | null;
  /** Min Price */
  min_price?: number | null;
  /** Max Price */
  max_price?: number | null;
  /** Min Rating */
  min_rating?: number | null;
  /** Sort By */
  sort_by?: string | null;
}

export type ListDestinationsData = DestinationListResponse;

export type ListDestinationsError = HTTPValidationError;

export interface GetFeaturedDestinationsParams {
  /**
   * Limit
   * @min 1
   * @max 20
   * @default 6
   */
  limit?: number;
}

/** Response Get Featured Destinations */
export type GetFeaturedDestinationsData = Destination[];

export type GetFeaturedDestinationsError = HTTPValidationError;

export type GetCategoriesData = CategoryResponse;

export type GetCountriesData = CountryResponse;

export interface GetDestinationParams {
  /** Destination Id */
  destinationId: number;
}

export type GetDestinationData = Destination;

export type GetDestinationError = HTTPValidationError;

export type CheckHealthResult = HealthResponse;
