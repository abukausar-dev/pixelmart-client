export interface Category {
    _id: string;
    name: string;
    slug: string;
    icon?: string;
    isActive: boolean;
    createdAt?: string;
}

export interface ProductUpdateNote {
    version: string;
    note: string;
    releasedAt: string;
}

export interface Product {
    _id: string;
    sellerId: string;
    sellerName: string;
    categoryId: string;
    categoryName: string;
    categorySlug: string;
    title: string;
    shortDescription: string;
    fullDescription?: string;
    thumbnail: string;
    previewImages?: string[];
    fileType: string;
    fileSize: string;
    price: number;
    discountPrice?: number | null;
    effectivePrice?: number;
    tags?: string[];
    status: "pending" | "approved" | "rejected" | "archived";
    rejectionReason?: string;
    totalSales: number;
    averageRating: number;
    reviewCount: number;
    version?: string;
    updateNotes?: ProductUpdateNote[];
    createdAt: string;
    updatedAt?: string;
}

export interface FeaturedCreator {
    _id: string;
    name: string;
    image?: string | null;
    bio?: string;
    storeName?: string;
    storeSlug?: string;
    isVerified: boolean;
    publishedProductCount: number;
    totalSales: number;
    createdAt?: string;
}

export interface ReviewItem {
    _id: string;
    productId: string;
    sellerId: string;
    buyerId: string;
    buyerName: string;
    buyerImage?: string;
    rating: number;
    comment: string;
    isHidden?: boolean;
    moderationReason?: string;
    createdAt: string;
    updatedAt?: string;
    product?: {
        title: string;
        thumbnail: string;
        categoryName?: string;
        price?: number;
        discountPrice?: number | null;
    };
}

export interface PaginationMeta {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
}

export interface CartItem {
    _id: string;
    title: string;
    thumbnail: string;
    categoryName: string;
    sellerId: string;
    sellerName: string;
    price: number;
    discountPrice?: number | null;
    fileType: string;
    fileSize: string;
}

export interface CompareItem {
    _id: string;
    title: string;
    thumbnail: string;
    categoryName: string;
    sellerName: string;
    price: number;
    discountPrice?: number | null;
    fileType: string;
    fileSize: string;
    averageRating: number;
    reviewCount: number;
    totalSales: number;
    shortDescription: string;
}
