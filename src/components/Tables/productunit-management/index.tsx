"use client"

import { PencilSquareIcon, TrashIcon, UploadIcon } from '@/assets/icons';
import { Button } from '@/components/ui-elements/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useProductUnitStore } from '@/store/product/ProductUnitStore';
import { ProductUnit } from '@/types/product';
import { Description, Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import React, { use, useEffect, useState } from 'react'

export default function ProductUnitManagement() {

    const {
        productUnits,
        loading,
        error,
        getProductUnits,
        createProductUnit,
        updateProductUnit,
        deleteProductUnit,
        clearError
    } = useProductUnitStore();

    const [isOpen, setIsOpen] = React.useState(false);
    const [isEdit, setIsEdit] = React.useState(false);
    const [editingProductUnit, setEditingProductUnit] = useState<ProductUnit | null>(null);
    const [searchTerm, setSearchTerm] = React.useState('');

    const [newProductUnit, setNewProductUnit] = useState({
        name: '',
        code: ''
    });

    useEffect(() => {
        const loadData = async () => {
            await getProductUnits();
        };
        loadData();
    }, [getProductUnits]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewProductUnit((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (isEdit && editingProductUnit) {
            await updateProductUnit(editingProductUnit.id, newProductUnit);
            setIsEdit(false);
            setEditingProductUnit(null);
        }
        else {
            await createProductUnit(newProductUnit);
        }

        setIsOpen(false);
        resetForm();
    }

    const handleEdit = (productUnit: ProductUnit) => {
        setIsEdit(true);
        setEditingProductUnit(productUnit);
        setNewProductUnit({
            name: productUnit.name,
            code: productUnit.code ?? ""
        });
        setIsOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this product unit?')) {
            await deleteProductUnit(id);
        }
    };

    const resetForm = () => {
        setIsEdit(false);
        setEditingProductUnit(null);
        setNewProductUnit({ name: '', code: '' });

    }

    const handleDialogClose = () => {
        setIsOpen(false);
        resetForm();
        clearError();
    };

    const filteredProductUnits = productUnits.filter((pu) =>
        (pu.name ?? "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (pu.code ?? "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && productUnits.length === 0) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-lg">Loading...</div>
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
            <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-4 sm:py-5'>
                <div className='flex items-center gap-2 w-full sm:w-auto'>
                    <input
                        type="text"
                        placeholder="Search by name or code"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full sm:w-64 px-4 py-2 rounded-lg border border-stroke bg-white text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                    />
                    <Button
                        label='ເພີ່ມຫົວໜ່ວຍ'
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
                        <TableHead className="min-w-[120px] pl-5 sm:pl-6 xl:pl-7.5">
                            Name
                        </TableHead>
                        <TableHead className='text-right xl:pr-7.5'>
                            Action
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {filteredProductUnits.map((productUnit, index) => (
                        <TableRow
                            key={`${productUnit.id}-${index}`}
                            className="text-base font-medium text-dark dark:text-white">
                            <TableCell className="flex min-w-fit items-center gap-2 pl-5 sm:pl-6 xl:pl-7.5">
                                <div className="font-semibold">{productUnit.name}</div>
                            </TableCell>
                            <TableCell className="xl:pr-7.5">
                                <div className='flex justify-end gap-2 items-center'>
                                    <button
                                        className="hover:text-primary"
                                        onClick={() => handleEdit(productUnit)}
                                    >
                                        <span className="sr-only">Edit productUnit</span>
                                        <PencilSquareIcon />
                                    </button>
                                    <button
                                        className="hover:text-red-500"
                                        onClick={() => handleDelete(productUnit.id)}
                                    >
                                        <span className="sr-only">Delete productUnit</span>
                                        <TrashIcon />
                                    </button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {filteredProductUnits.length === 0 && (
                <div className="flex items-center justify-center p-8">
                    <div className="text-lg">No product units found.</div>
                </div>
            )}

            <Dialog open={isOpen} onClose={handleDialogClose} className="fixed z-10 inset-0 overflow-y-auto">
                <div className="fixed inset-0 bg-black/30 flex w-screen items-center justify-center p-4" aria-hidden="true">
                    <DialogPanel className="mx-auto w-full max-w-md rounded bg-white p-6 shadow-lg">
                        <DialogTitle className="text-lg font-medium text-gray-900 mb-4">
                            {isEdit ? 'Edit Product Unit' : 'Add Product Unit'}
                        </DialogTitle>
                        <Description>
                            {isEdit ? 'ແກ້ໄຂຂໍ້ມູນໝວດໝູ່ສິນຄ້າ' : 'ກະລຸນາໃສ່ຂໍ້ມູນໝວດໝູ່ສິນຄ້າ'}
                        </Description>

                        <form>
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={newProductUnit.name}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                                />
                            </div>

                            <div>
                                <label htmlFor='code' className="block text-sm font-medium text-gray-700 mb-1">
                                    Code
                                </label>
                                <input
                                    type="number"
                                    id="code"
                                    name="code"
                                    value={newProductUnit.code}
                                    onChange={handleInputChange}
                                    className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none transition-all focus:border-primary dark:border-dark-3 dark:bg-gray-dark dark:text-white dark:focus:border-primary"
                                />
                            </div>

                            <div className="flex gap-2 pt-4">
                                <Button
                                    label="บันทึก"
                                    variant="primary"
                                    shape="rounded"
                                    size="small"
                                    onClick={handleSubmit}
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
    )
}
