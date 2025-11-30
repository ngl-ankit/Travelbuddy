import {
  BookingRequest,
  CheckHealthData,
  CheckHealthResult,
  ConfirmPaymentData,
  ConfirmPaymentError,
  CreateBookingData,
  CreateBookingError,
  GetBookingByReferenceData,
  GetBookingByReferenceError,
  GetBookingByReferenceParams,
  GetCategoriesData,
  GetCountriesData,
  GetDestinationData,
  GetDestinationError,
  GetDestinationParams,
  GetFeaturedDestinationsData,
  GetFeaturedDestinationsError,
  GetFeaturedDestinationsParams,
  ListDestinationsData,
  ListDestinationsError,
  ListDestinationsParams,
  PaymentConfirmRequest,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class Brain<SecurityDataType = unknown> extends HttpClient<SecurityDataType> {
  /**
   * @description Check health of application. Returns 200 when OK, 500 when not.
   *
   * @name check_health
   * @summary Check Health
   * @request GET:/_healthz
   */
  check_health = (params: RequestParams = {}) =>
    this.request<CheckHealthData, any>({
      path: `/_healthz`,
      method: "GET",
      ...params,
    });

  /**
   * @description Create a new booking with pending payment status. Calculates total nights and amount automatically.
   *
   * @tags dbtn/module:bookings
   * @name create_booking
   * @summary Create Booking
   * @request POST:/routes/bookings/create
   */
  create_booking = (data: BookingRequest, params: RequestParams = {}) =>
    this.request<CreateBookingData, CreateBookingError>({
      path: `/routes/bookings/create`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });

  /**
   * @description Demo payment confirmation - simulates payment processing. In production, this would integrate with a real payment gateway.
   *
   * @tags dbtn/module:bookings
   * @name confirm_payment
   * @summary Confirm Payment
   * @request POST:/routes/bookings/confirm-payment
   */
  confirm_payment = (data: PaymentConfirmRequest, params: RequestParams = {}) =>
    this.request<ConfirmPaymentData, ConfirmPaymentError>({
      path: `/routes/bookings/confirm-payment`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });

  /**
   * @description Get booking details by booking reference
   *
   * @tags dbtn/module:bookings
   * @name get_booking_by_reference
   * @summary Get Booking By Reference
   * @request GET:/routes/bookings/reference/{booking_reference}
   */
  get_booking_by_reference = (
    { bookingReference, ...query }: GetBookingByReferenceParams,
    params: RequestParams = {},
  ) =>
    this.request<GetBookingByReferenceData, GetBookingByReferenceError>({
      path: `/routes/bookings/reference/${bookingReference}`,
      method: "GET",
      ...params,
    });

  /**
   * @description Get paginated list of destinations with advanced filtering and search
   *
   * @tags dbtn/module:destinations
   * @name list_destinations
   * @summary List Destinations
   * @request GET:/routes/destinations/list
   */
  list_destinations = (query: ListDestinationsParams, params: RequestParams = {}) =>
    this.request<ListDestinationsData, ListDestinationsError>({
      path: `/routes/destinations/list`,
      method: "GET",
      query: query,
      ...params,
    });

  /**
   * @description Get featured destinations (top rated)
   *
   * @tags dbtn/module:destinations
   * @name get_featured_destinations
   * @summary Get Featured Destinations
   * @request GET:/routes/destinations/featured
   */
  get_featured_destinations = (query: GetFeaturedDestinationsParams, params: RequestParams = {}) =>
    this.request<GetFeaturedDestinationsData, GetFeaturedDestinationsError>({
      path: `/routes/destinations/featured`,
      method: "GET",
      query: query,
      ...params,
    });

  /**
   * @description Get all unique destination categories
   *
   * @tags dbtn/module:destinations
   * @name get_categories
   * @summary Get Categories
   * @request GET:/routes/destinations/categories
   */
  get_categories = (params: RequestParams = {}) =>
    this.request<GetCategoriesData, any>({
      path: `/routes/destinations/categories`,
      method: "GET",
      ...params,
    });

  /**
   * @description Get all unique destination countries
   *
   * @tags dbtn/module:destinations
   * @name get_countries
   * @summary Get Countries
   * @request GET:/routes/destinations/countries
   */
  get_countries = (params: RequestParams = {}) =>
    this.request<GetCountriesData, any>({
      path: `/routes/destinations/countries`,
      method: "GET",
      ...params,
    });

  /**
   * @description Get a single destination by ID
   *
   * @tags dbtn/module:destinations
   * @name get_destination
   * @summary Get Destination
   * @request GET:/routes/destinations/{destination_id}
   */
  get_destination = ({ destinationId, ...query }: GetDestinationParams, params: RequestParams = {}) =>
    this.request<GetDestinationData, GetDestinationError>({
      path: `/routes/destinations/${destinationId}`,
      method: "GET",
      ...params,
    });

  /**
   * @description Lightweight health endpoint used by platform deploy checks and the frontend client. Returns 200 OK with a simple status payload when the app is running.
   *
   * @tags dbtn/module:health
   * @name check_health
   * @summary Check Health
   * @request GET:/routes/_healthz
   */
  check_health = (params: RequestParams = {}) =>
    this.request<CheckHealthResult, any>({
      path: `/routes/_healthz`,
      method: "GET",
      ...params,
    });
}
