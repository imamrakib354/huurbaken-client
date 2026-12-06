export type PropertyType = "apartment" | "house" | "residential_building" | "portfolio"

export type RentalStatus = "fully_rented" | "partially_rented" | "vacant"

export type PropertyStatus =
  | "pending"
  | "under_review"
  | "contacted"
  | "offer_made"
  | "purchased"
  | "rejected"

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
