export interface IUserProfile {
  _id: string
  name: string
  email: string
  role: "seller" | "admin"
  image?: string | null
  createdAt: string
  updatedAt?: string
}

export interface IAdminUser extends IUserProfile {
  totalProperties: number
  pendingProperties: number
  purchasedProperties: number
}
