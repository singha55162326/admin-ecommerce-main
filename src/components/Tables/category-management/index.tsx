"use client";
import { PencilSquareIcon, TrashIcon, UploadIcon } from '@/assets/icons';
import { useCategoryStore } from '@/store/category/categoryStore';
import { Category } from '@/types/product';
import { Button } from '@/components/ui-elements/button';
import React, { useEffect, useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { Description, Dialog, DialogPanel, DialogTitle } from '@headlessui/react';



const getCategoryImageUrl = (catimg: string | File | null | undefined): string => {
    if (!catimg) return "/placeholder-image.jpg";

    // ถ้าเป็น File
    if (catimg instanceof File) {
        return URL.createObjectURL(catimg);
    }

    // ถ้าเป็น string ที่เป็น URL เต็ม
    if (typeof catimg === "string" && catimg.startsWith("http")) {
        return catimg;
    }

    // ถ้าเป็น string ที่เป็นชื่อไฟล์
    if (typeof catimg === "string") {
        return `${process.env.NEXT_PUBLIC_API_URL}/upload/category/${catimg}`;
    }

    return "/placeholder-image.jpg";
};

export default function CategoryManagement() {

    const {
        categories,
        loading,
        error,
        getCategories,
        createCategory,
        updateCategory,
        deleteCategory,
        clearError
    } = useCategoryStore();

    const [isOpen, setIsOpen] = React.useState(false);
    const [isEdit, setIsEdit] = React.useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const [categoryImageFile, setCategoryImageFile] = useState<File | null>(null);
    const [categoryImagePreview, setCategoryImagePreview] = useState<string | null>(null);

    const [newCategory, setNewCategory] = useState<{ name: string; code: string }>({
        name: '',
        code: ''
    });

    useEffect(() => {
        getCategories();
    }, [getCategories]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewCategory((prev) => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        if (file) {
            setCategoryImageFile(file);
            setCategoryImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        try {
            if (isEdit && editingCategory) {
                await updateCategory(editingCategory.id, {
                    ...newCategory,
                    catimg: categoryImageFile || undefined
                });
            } else {
                await createCategory({
                    ...newCategory,
                    catimg: categoryImageFile || undefined
                });
            }
            // ✅ Refresh หน้าใหม่หลังจากบันทึกสำเร็จ
            await getCategories();

            setIsOpen(false);
            resetForm();
        } catch (err) {
            console.error('Failed to save category', err);
        }
    };

    const resetForm = () => {
        setNewCategory({ name: '', code: '' });
        setCategoryImageFile(null);
        setCategoryImagePreview(null);
        setIsEdit(false);
        setEditingCategory(null);
        clearError();
    };

    const handleEdit = (category: Category) => {
        setIsEdit(true);
        setEditingCategory(category);
        setNewCategory({
            name: category.name,
            code: category.code ?? ""
        });
        setIsOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this category?')) {
            await deleteCategory(id);
        }
    };

    const handleDialogClose = () => {
        setIsOpen(false);
        resetForm();
    };

    const filteredCategories = categories.filter((cat) =>
        (cat.name ?? "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (cat.code ?? "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && categories.length === 0) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-lg">Loading categories...</div>
            </div>
        );
    }

    return (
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
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by name or code"
                        className="w-full sm:w-64 px-4 py-2 rounded-lg border border-stroke bg-white text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                    />
                    <Button
                        label='ເພີ່ມໝວດໝູ່'
                        icon={<UploadIcon />}
                        variant='primary'
                        shape='rounded'
                        size='small'
                        onClick={() => setIsOpen(true)}
                    />
                </div>
            </div>

            <Table>
                <TableHeader>
                    <TableRow className="border-none bg-[#F7F9FC] dark:bg-dark-2 [&>th]:py-4 [&>th]:text-base [&>th]:text-dark [&>th]:dark:text-white">
                        <TableHead className="min-w-[120px] pl-5 sm:pl-6 xl:pl-7.5">Name</TableHead>
                        <TableHead className='text-right xl:pr-7.5'>Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredCategories.map((category, index) => (
                        <TableRow key={`${category.id}-${index}`}
                            className="text-base font-medium text-dark dark:text-white">
                            <TableCell className="flex min-w-fit items-center gap-2 pl-5 sm:pl-6 xl:pl-7.5">
                                <Image
                                    src={getCategoryImageUrl(category.catimg)}
                                    className="aspect-[6/5] w-15 rounded-[5px] object-cover"
                                    width={60}
                                    height={60}
                                    alt={`Image for Category ${category.name}`}
                                    onError={(e) => {
                                        (e.currentTarget as HTMLImageElement).src = '/placeholder-image.jpg';
                                    }}
                                />
                                <div>
                                    <div className="font-semibold">{category.name}</div>
                                </div>
                            </TableCell>
                            <TableCell className="xl:pr-7.5">
                                <div className='flex justify-end gap-2 items-center'>
                                    <button className="hover:text-primary" onClick={() => handleEdit(category)}>
                                        <span className="sr-only">Edit Category</span>
                                        <PencilSquareIcon />
                                    </button>
                                    <button className="hover:text-red-500" onClick={() => handleDelete(category.id)}>
                                        <span className="sr-only">Delete Category</span>
                                        <TrashIcon />
                                    </button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {filteredCategories.length === 0 && (
                <div className="flex items-center justify-center p-8">
                    <div className="text-lg">No categories found.</div>
                </div>
            )}

            {/* Dialog Form */}
            <Dialog open={isOpen} onClose={handleDialogClose} className="fixed z-10 inset-0 overflow-y-auto">
                <div className="fixed inset-0 bg-black/30 flex w-screen items-center justify-center p-4" aria-hidden="true">
                    <DialogPanel className="mx-auto w-full max-w-md rounded bg-white p-6 shadow-lg">
                        <DialogTitle className="text-lg font-medium text-gray-900 mb-4">
                            {isEdit ? 'Edit Category' : 'Add Category'}
                        </DialogTitle>
                        <Description>
                            {isEdit ? 'แก้ไขข้อมูลหมวดหมู่สินค้า' : 'กรุณากรอกข้อมูลหมวดหมู่สินค้าใหม่'}
                        </Description>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor='name' className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={newCategory.name}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none focus:border-primary"
                                />
                            </div>

                            <div>
                                <label htmlFor='code' className="block text-sm font-medium text-gray-700 mb-1">Code</label>
                                <input
                                    type="number"
                                    id="code"
                                    name="code"
                                    value={newCategory.code}
                                    onChange={handleInputChange}
                                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none focus:border-primary"
                                />
                            </div>

                            <div className='relative mb-5 block w-full rounded-xl border border-dashed border-gray-400 bg-gray-100 hover:border-primary'>
                                <input
                                    type="file"
                                    name="catimg"
                                    id="catimg"
                                    onChange={handleImageChange}  // ✅ ใช้ function แยก
                                    accept="image/png, image/jpg, image/jpeg"
                                    hidden
                                />
                                <label
                                    htmlFor="catimg"
                                    className="flex cursor-pointer flex-col items-center justify-center p-4 sm:py-7.5"
                                >
                                    <div className="flex size-14 items-center justify-center rounded-full border border-stroke bg-white">
                                        <UploadIcon />
                                    </div>
                                    <p className="mt-2 text-sm font-medium">
                                        <span className="text-primary">Click to upload</span> or drag and drop
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        PNG, JPG (max 800x800px)
                                    </p>
                                </label>
                            </div>

                            {categoryImagePreview && (
                                <div className="mt-2">
                                    <Image
                                        src={categoryImagePreview}
                                        alt="Category Preview"
                                        width={100}
                                        height={100}
                                        className="rounded"
                                    />
                                </div>
                            )}

                            <div className="flex gap-2 p-4">
                                <Button label="บันทึก" variant="primary" shape="rounded" size="small" onClick={handleSubmit} />
                                <Button label="ยกเลิก" variant="outlinePrimary" shape="rounded" size="small" onClick={handleDialogClose} />
                            </div>
                        </form>
                    </DialogPanel>
                </div>
            </Dialog>
        </div>
    );
}
