// src/store/product/productStore.ts
import { create } from 'zustand';
import axios from 'axios'; // ✅ นำเข้า axios โดยตรง
import apiClient from '@/lib/axios'; // Import axios instance ที่มี interceptor
import { Product, Category, ProductUnit, ProductFormData } from '@/types/product';

// ✅ เพิ่มฟังก์ชันใหม่สำหรับการอัปโหลดไฟล์รูปภาพ
export const uploadProductImageAPI = async (file: File): Promise<string> => {
    try {
        const formData = new FormData();
        formData.append('file', file);

        // ✅ แก้ไข: ใช้ axios โดยตรงเพื่อกำหนด URL เต็ม
        // ✅ เพื่อหลีกเลี่ยง baseURL ของ apiClient
        const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/upload/product`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        // คาดหวังว่า backend จะส่งชื่อไฟล์กลับมา เช่น { "filename": "12345.jpg" }
        return response.data.filename;
    } catch (error) {
        console.error('Image upload failed:', error);
        throw new Error('Failed to upload image. Please try again.');
    }
};

interface ProductState {
    products: Product[];
    loading: boolean;
    error: string | null;

    // Actions
    getProducts: () => Promise<void>;
    // ✅ เปลี่ยน payload ให้รับ ProductFormData
    createProduct: (payload: ProductFormData) => Promise<Product>;
    updateProduct: (id: number, payload: ProductFormData) => Promise<Product>;
    deleteProduct: (id: number) => Promise<void>;
    clearError: () => void;
}

// Zustand Store - Using axios instance with interceptors
export const useProductStore = create<ProductState>((set, get) => ({
    products: [],
    loading: false,
    error: null,

    getProducts: async () => {
        set({ loading: true, error: null });
        try {
            const response = await apiClient.get('/products');
            set({ products: response.data, loading: false });
        } catch (error: any) {
            console.error('Failed to fetch products', error);
            set({
                error: error.response?.data?.message || error.message || 'Failed to fetch products',
                loading: false
            });
        }
    },

    // ✅ ปรับปรุงให้รับ ProductFormData โดยตรง
    createProduct: async (payload: ProductFormData) => {
        set({ error: null });
        try {
            const productData = {
                ...payload,
                // ใส่ค่าเริ่มต้นที่จำเป็นตาม Product entity
                actived: payload.actived || 'A'
            };

            // ส่งข้อมูล productData ที่มีชื่อไฟล์รูปภาพแล้ว
            const response = await apiClient.post('/products', productData);

            set((state) => ({
                products: [...state.products, response.data],
            }));

            return response.data;
        } catch (error: any) {
            console.error('Failed to create product', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to create product';

            set({ error: errorMessage });
            throw error;
        }
    },

    // ✅ ปรับปรุงให้รับ ProductFormData โดยตรง
    updateProduct: async (id: number, payload: ProductFormData) => {
        set({ error: null });
        try {
            const response = await apiClient.put(`/products/${id}`, payload);

            set((state) => ({
                products: state.products.map((product) =>
                    product.id === id ? response.data : product
                ),
            }));

            return response.data;
        } catch (error: any) {
            console.error('Failed to update product', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to update product';

            set({ error: errorMessage });
            throw error;
        }
    },

    deleteProduct: async (id: number) => {
        set({ error: null });
        try {
            await apiClient.delete(`/products/${id}`);
            set((state) => ({
                products: state.products.filter((product) => product.id !== id),
            }));
        } catch (error: any) {
            console.error('Failed to delete product', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to delete product';

            set({ error: errorMessage });
            set({ loading: false }); // Ensure loading is set to false in case of an error
            throw error;
        }
    },

    clearError: () => set({ error: null }),
}));

// Helper function to get categories
export const getCategoriesAPI = async (): Promise<Category[]> => {
    try {
        const response = await apiClient.get('/categorys');
        return response.data;
    } catch (error) {
        console.error('Failed to fetch categories:', error);
        throw error;
    }
};

// Helper function to get product units
export const getProductUnitsAPI = async (): Promise<ProductUnit[]> => {
    try {
        const response = await apiClient.get('/productunits');
        return response.data;
    } catch (error) {
        console.error('Failed to fetch product units:', error);
        throw error;
    }
};
