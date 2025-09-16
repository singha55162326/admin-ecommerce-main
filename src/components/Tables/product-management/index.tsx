// components/ProductManagement.tsx
"use client";

import React, { useState, useEffect } from 'react'
import Image from 'next/image';
import { PencilSquareIcon, TrashIcon, UploadIcon } from '@/assets/icons';
import { Button } from '@/components/ui-elements/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Dialog, DialogPanel, DialogTitle, Description } from '@headlessui/react';
import {
    useProductStore,
    getCategoriesAPI,
    getProductUnitsAPI,
    uploadProductImageAPI, // ✅ นำเข้าฟังก์ชันใหม่
} from '@/store/product/productStore';
import { Product, Category, ProductUnit, ProductFormData } from '@/types/product';

// Helper function to get product image URL
const getProductImageUrl = (pimg: string | null | undefined): string => {
    if (!pimg) return '/placeholder-image.jpg';
    if (pimg.startsWith('http')) return pimg;
    return `${process.env.NEXT_PUBLIC_API_URL}/upload/product/${pimg}`;
};

export default function ProductManagement() {
    const {
        products,
        loading,
        error,
        getProducts,
        createProduct,
        updateProduct,
        deleteProduct,
        clearError
    } = useProductStore();

    const [isOpen, setIsOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [productUnits, setProductUnits] = useState<ProductUnit[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    // ✅ State ใหม่สำหรับเก็บข้อมูลไฟล์รูปภาพ
    const [productImageFile, setProductImageFile] = useState<File | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    // State สำหรับฟอร์มเพิ่ม/แก้ไขสินค้า
    const [newProduct, setNewProduct] = useState<ProductFormData>({
        categoryId: 0,
        productunitId: 0,
        userCode: '',
        title: '',
        detail: '',
        price: '',
        pimg: '',
    });

    // Load initial data
    useEffect(() => {
        const loadData = async () => {
            await getProducts();

            try {
                const [categoriesData, unitsData] = await Promise.all([
                    getCategoriesAPI(),
                    getProductUnitsAPI()
                ]);
                setCategories(categoriesData);
                setProductUnits(unitsData);
            } catch (err) {
                console.error('Failed to load categories or units:', err);
            }
        };
        loadData();
    }, [getProducts]);

    // Handle input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setNewProduct(prev => ({
            ...prev,
            [name]: name === 'categoryId' || name === 'productunitId' ? parseInt(value) : value
        }));
    };

    // ✅ Handle file input change
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setProductImageFile(file);
            setPreviewImage(URL.createObjectURL(file));
            setNewProduct(prev => ({ ...prev, pimg: file.name }));
        } else {
            setProductImageFile(null);
            setPreviewImage(null);
            setNewProduct(prev => ({ ...prev, pimg: '' }));
        }
    };

    // Handle form submission
    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            let pimgFileName = newProduct.pimg;

            // ✅ หากมีไฟล์รูปภาพที่เลือกไว้ ให้ทำการอัปโหลดก่อน
            if (productImageFile) {
                const uploadedFileName = await uploadProductImageAPI(productImageFile);
                pimgFileName = uploadedFileName;
            }

            const productData = {
                ...newProduct,
                pimg: pimgFileName, // ✅ ใช้ชื่อไฟล์ที่ได้จากการอัปโหลด
            };

            if (isEdit && editingProduct) {
                await updateProduct(editingProduct.id, productData);
            } else {
                await createProduct(productData);
            }

            setIsOpen(false);
            resetForm();
        } catch (err) {
            console.error('Form submission error:', err);
        }
    };

    // Reset form
    const resetForm = () => {
        setNewProduct({
            categoryId: 0,
            productunitId: 0,
            userCode: '',
            title: '',
            detail: '',
            price: '',
            pimg: '',
        });
        setIsEdit(false);
        setEditingProduct(null);
        setProductImageFile(null); // ✅ Reset file state
        setPreviewImage(null); // ✅ Reset preview
    };

    // Handle edit product
    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setNewProduct({
            categoryId: product.categoryId,
            productunitId: product.productunitId,
            userCode: product.userCode,
            title: product.title,
            detail: product.detail,
            price: product.price,
            pimg: product.pimg,
        });
        setIsEdit(true);
        setIsOpen(true);
        setPreviewImage(getProductImageUrl(product.pimg));
    };

    // Handle delete product
    const handleDelete = async (product: Product) => {
        if (window.confirm(`คุณต้องการลบสินค้า "${product.title}" หรือไม่?`)) {
            try {
                await deleteProduct(product.id);
            } catch (err) {
                console.error('Delete error:', err);
            }
        }
    };

    // Handle dialog close
    const handleDialogClose = () => {
        setIsOpen(false);
        resetForm();
        clearError();
    };

    // Filter products based on search term
    const filteredProducts = products.filter(product =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category?.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && products.length === 0) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-lg">Loading products...</div>
            </div>
        );
    }

    return (
        <>
            <div className="rounded-[10px] border border-stroke bg-white p-4 shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card sm:p-7.5">
                {error && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-600">{error}</p>
                        <button
                            onClick={clearError}
                            className="mt-2 text-sm text-red-500 hover:text-red-700 underline"
                        >
                            ปิดข้อความแจ้งเตือน
                        </button>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-4 sm:py-5">
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full sm:w-64 px-4 py-2 rounded-lg border border-stroke bg-white text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                        />
                        <Button
                            label="ເພີ່ມສິນຄ້າ"
                            variant="primary"
                            shape="rounded"
                            size="small"
                            icon={<UploadIcon />}
                            onClick={() => setIsOpen(true)}
                        />
                    </div>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow className="border-none bg-[#F7F9FC] dark:bg-dark-2 [&>th]:py-4 [&>th]:text-base [&>th]:text-dark [&>th]:dark:text-white">
                            <TableHead className="min-w-[120px] pl-5 sm:pl-6 xl:pl-7.5">
                                Product Name
                            </TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Unit</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className='text-right xl:pr-7.5'>
                                Action
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {filteredProducts.map((product) => (
                            <TableRow
                                className="text-base font-medium text-dark dark:text-white"
                                key={product.id}
                            >
                                <TableCell className="flex min-w-fit items-center gap-3 pl-5 sm:pl-6 xl:pl-7.5">
                                    {/* Option 1: Using helper function */}
                                    <Image
                                        src={getProductImageUrl(product.pimg)}
                                        className="aspect-[6/5] w-15 rounded-[5px] object-cover"
                                        width={60}
                                        height={50}
                                        alt={`Image for product ${product.title}`}
                                        role="presentation"
                                        onError={(e) => {
                                            e.currentTarget.src = '/placeholder-image.jpg';
                                        }}
                                    />

                                    <div>
                                        <div className="font-semibold">{product.title}</div>
                                        <div className="text-sm text-gray-500 truncate max-w-[200px]">{product.detail}</div>
                                    </div>
                                </TableCell>

                                <TableCell>{product.category?.name || 'N/A'}</TableCell>
                                <TableCell>{parseInt(product.price).toLocaleString()} ₭</TableCell>
                                <TableCell>{product.productunit?.name || 'N/A'}</TableCell>

                                <TableCell>
                                    <span className={`px-2 py-1 rounded-full text-xs ${product.actived === 'A'
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                        }`}>
                                        {product.actived === 'A' ? 'Active' : 'Inactive'}
                                    </span>
                                </TableCell>

                                <TableCell className="xl:pr-7.5">
                                    <div className="flex items-center justify-end gap-x-3.5">
                                        <button
                                            className="hover:text-primary"
                                            onClick={() => handleEdit(product)}
                                        >
                                            <span className="sr-only">Edit Product</span>
                                            <PencilSquareIcon />
                                        </button>

                                        <button
                                            className="hover:text-red-500"
                                            onClick={() => handleDelete(product)}
                                        >
                                            <span className="sr-only">Delete Product</span>
                                            <TrashIcon />
                                        </button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                {filteredProducts.length === 0 && !loading && (
                    <div className="text-center py-8 text-gray-500">
                        {searchTerm ? 'ไม่พบสินค้าที่ค้นหา' : 'ไม่มีข้อมูลสินค้า'}
                    </div>
                )}

                <Dialog open={isOpen} onClose={handleDialogClose} className="relative z-50">
                    <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
                    <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
                        <DialogPanel className="max-w-lg w-full rounded-2xl space-y-4 border bg-white p-8">
                            <DialogTitle className="text-2xl font-bold">
                                {isEdit ? 'แก้ไขสินค้า' : 'เพิ่มสินค้า'}
                            </DialogTitle>
                            <Description>
                                {isEdit ? 'แก้ไขข้อมูลสินค้า' : 'กรอกข้อมูลสินค้าเพื่อทำการเพิ่มลงในระบบ'}
                            </Description>

                            {error && (
                                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-red-600 text-sm">{error}</p>
                                </div>
                            )}

                            <form onSubmit={handleFormSubmit} className="space-y-4">
                                <div>
                                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                                        ชื่อสินค้า *
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        id="title"
                                        value={newProduct.title}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                                        required
                                    />
                                </div>

                                <div>
                                    <label htmlFor="detail" className="block text-sm font-medium text-gray-700 mb-1">
                                        รายละเอียด *
                                    </label>
                                    <textarea
                                        name="detail"
                                        id="detail"
                                        value={newProduct.detail}
                                        onChange={handleInputChange}
                                        rows={3}
                                        className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-1">
                                            หมวดหมู่ *
                                        </label>
                                        <select
                                            name="categoryId"
                                            id="categoryId"
                                            value={newProduct.categoryId}
                                            onChange={handleInputChange}
                                            className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                                            required
                                        >
                                            <option value={0}>เลือกหมวดหมู่</option>
                                            {categories.map((category) => (
                                                <option key={category.id} value={category.id}>
                                                    {category.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="productunitId" className="block text-sm font-medium text-gray-700 mb-1">
                                            หน่วย *
                                        </label>
                                        <select
                                            name="productunitId"
                                            id="productunitId"
                                            value={newProduct.productunitId}
                                            onChange={handleInputChange}
                                            className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                                            required
                                        >
                                            <option value={0}>เลือกหน่วย</option>
                                            {productUnits.map((unit) => (
                                                <option key={unit.id} value={unit.id}>
                                                    {unit.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                                            ราคา (₭) *
                                        </label>
                                        <input
                                            type="number"
                                            name="price"
                                            id="price"
                                            value={newProduct.price}
                                            onChange={handleInputChange}
                                            className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                                            required
                                            min="0"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="userCode" className="block text-sm font-medium text-gray-700 mb-1">
                                            รหัสผู้ใช้ *
                                        </label>
                                        <input
                                            type="text"
                                            name="userCode"
                                            id="userCode"
                                            value={newProduct.userCode}
                                            onChange={handleInputChange}
                                            className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                                            required
                                        />
                                    </div>
                                </div>
                                {/* ✅ ส่วนที่ปรับปรุงสำหรับการอัปโหลดไฟล์ */}
                                <div className='relative mb-5.5 block w-full rounded-xl border border-dashed border-gray-4 bg-gray-2 hover:border-primary dark:border-dark-3 dark:bg-dark-2 dark:hover:border-primary'>
                                    {/* <label htmlFor="pimg" className="block text-sm font-medium text-gray-700 mb-1">
                                        รูปภาพสินค้า
                                    </label> */}
                                    <input
                                        type="file"
                                        name="pimg"
                                        id="pimg"
                                        onChange={handleFileChange}
                                        accept="image/png, image/jpg, image/jpeg"
                                        hidden
                                    // className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                                    />
                                    <label
                                        htmlFor="pimg"
                                        className="flex cursor-pointer flex-col items-center justify-center p-4 sm:py-7.5"
                                    >
                                        <div className="flex size-13.5 items-center justify-center rounded-full border border-stroke bg-white dark:border-dark-3 dark:bg-gray-dark">
                                            <UploadIcon />
                                        </div>

                                        <p className="mt-2.5 text-body-sm font-medium">
                                            <span className="text-primary">Click to upload</span> or drag and
                                            drop
                                        </p>

                                        <p className="mt-1 text-body-xs">
                                            SVG, PNG, JPG or GIF (max, 800 X 800px)
                                        </p>
                                    </label>
                                </div>

                                <div>
                                    {/* แสดงตัวอย่างรูปภาพถ้ามีการเลือกไฟล์ใหม่หรือแก้ไขสินค้า   */}
                                    {previewImage && (
                                        <div className="mt-2 w-full max-w-xs h-32 rounded-lg overflow-hidden border border-stroke">
                                            <Image
                                                src={previewImage}
                                                alt="Product Image Preview"
                                                width={200}
                                                height={128}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <Button
                                        label="บันทึก"
                                        variant="primary"
                                        shape="rounded"
                                        size="small"
                                        onClick={handleFormSubmit}
                                    />
                                    <Button
                                        label="ยกเลิก"
                                        variant="outlinePrimary"
                                        shape="rounded"
                                        size="small"
                                        onClick={() => setIsOpen(false)}
                                    />
                                </div>
                            </form>
                        </DialogPanel>
                    </div>
                </Dialog>
            </div>
        </>
    )
}