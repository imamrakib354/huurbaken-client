export type PropertyType = "apartment" | "house" | "residential_building"

export type RentalStatus = "fully_rented" | "partially_rented" | "vacant"

export type PropertyStatus =
  | "pending"
  | "under_review"
  | "contacted"
  | "offer_made"
  | "purchased"
  | "rejected"

export interface PropertyStatusUpdate {
  status: PropertyStatus
  offerPrice?: number
  purchasePrice?: number
  publishOnHomepage?: boolean
}

export type OfferResponseState = "pending" | "accepted" | "rejected" | "countered"
export type OfferResponseAction = "accept" | "reject" | "counter"

export type OfferResponseRequest =
  | { action: "accept" | "reject"; offerVersion: number }
  | { action: "counter"; offerVersion: number; counterOfferPrice: number }

export interface PropertyFormData {
  title: string
  propertyType: PropertyType
  city: string
  postalCode: string
  address?: string
  propertySize: number
  numberOfUnits: number
  rentalStatus: RentalStatus
  monthlyRentalIncome?: number
  expectedPrice?: number
  image?: string
  description: string
  ownerName: string
  ownerEmail: string
  ownerPhone?: string
  privacyAcknowledged: boolean
}

export interface IProperty extends PropertyFormData {
  _id: string
  sellerId: string | null
  status: PropertyStatus
  offerPrice: number | null
  // Optional while older backend records do not yet include offer-response metadata.
  offerResponse?: OfferResponseState | null
  counterOfferPrice?: number | null
  offerVersion?: number
  offerRespondedAt?: string | null
  purchasePrice: number | null
  purchasedAt: string | null
  publishOnHomepage: boolean
  createdAt: string
  updatedAt: string
}

export type IRecentProperty = Pick<
  IProperty,
  "_id" | "title" | "propertyType" | "city" | "propertySize" | "numberOfUnits" | "rentalStatus" | "image" | "purchasePrice" | "purchasedAt"
>
