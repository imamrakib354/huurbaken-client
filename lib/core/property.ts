import "server-only"

import type { IProperty, PropertyFormData } from "@/lib/types/property"

// The API uses different names for these six fields.
export type ApiProperty = Omit<
  IProperty,
  "propertySize" | "numberOfUnits" | "expectedPrice" | "image" | "ownerEmail" | "ownerPhone"
> & {
  size: number
  units: number
  expectedSellingPrice?: number
  imageUrl?: string
  email: string
  phone?: string
}

export function fromPropertyApi(property: ApiProperty): IProperty {
  const { size, units, expectedSellingPrice, imageUrl, email, phone, ...rest } = property
  return {
    ...rest,
    propertySize: size,
    numberOfUnits: units,
    expectedPrice: expectedSellingPrice,
    image: imageUrl,
    ownerEmail: email,
    ownerPhone: phone,
  }
}

export function toPropertyApi(property: Partial<PropertyFormData>) {
  const { propertySize, numberOfUnits, expectedPrice, image, ownerEmail, ownerPhone, ...rest } = property
  return {
    ...rest,
    size: propertySize,
    units: numberOfUnits,
    expectedSellingPrice: expectedPrice,
    imageUrl: image,
    email: ownerEmail,
    phone: ownerPhone,
  }
}
