
"use client";
import { PencilSquareIcon, TrashIcon, UploadIcon } from "@/assets/icons";
import { useProductStatusStore } from "@/store/product/productStatusStore";
import { ProductStatus } from "@/types/product";
import { Button } from "@/components/ui-elements/button";
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Description,
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";

export default function ProductStatusManagement() {
  const {
    statuses,
    loading,
    error,
    getStatuses,
    createStatus,
    updateStatus,
    deleteStatus,
    clearError,
  } = useProductStatusStore();

  const [isOpen, setIsOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingStatus, setEditingStatus] = useState<ProductStatus | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [newStatus, setNewStatus] = useState<{ name: string; code: string }>({
    name: "",
    code: "",
  });

  useEffect(() => {
    getStatuses();
  }, [getStatuses]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewStatus((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    try {
      if (isEdit && editingStatus) {
        await updateStatus(editingStatus.id, newStatus);
      } else {
        await createStatus(newStatus);
      }
      await getStatuses();
      setIsOpen(false);
      resetForm();
    } catch (err) {
      console.error("Failed to save status", err);
    }
  };

  const resetForm = () => {
    setNewStatus({ name: "", code: "" });
    setIsEdit(false);
    setEditingStatus(null);
    clearError();
  };

  const handleEdit = (status: ProductStatus) => {
    setIsEdit(true);
    setEditingStatus(status);
    setNewStatus({
      name: status.name,
      code: status.code ?? "",
    });
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this status?")) {
      await deleteStatus(id);
    }
  };

  const handleDialogClose = () => {
    setIsOpen(false);
    resetForm();
  };

  const filteredStatuses = statuses.filter(
    (s) =>
      (s.name ?? "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.code ?? "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && statuses.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">Loading product statuses...</div>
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

      {/* Search & Add button */}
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
            label="ເພີ່ມສະຖານະ"
            icon={<UploadIcon />}
            variant="primary"
            shape="rounded"
            size="small"
            onClick={() => setIsOpen(true)}
          />
        </div>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow className="border-none bg-[#F7F9FC] dark:bg-dark-2 [&>th]:py-4 [&>th]:text-base [&>th]:text-dark [&>th]:dark:text-white">
            <TableHead className="min-w-[120px] pl-5 sm:pl-6 xl:pl-7.5">
              Name
            </TableHead>
            <TableHead>Code</TableHead>
            <TableHead className="text-right xl:pr-7.5">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredStatuses.map((status, index) => (
            <TableRow
              key={`${status.id}-${index}`}
              className="text-base font-medium text-dark dark:text-white"
            >
              <TableCell className="pl-5 sm:pl-6 xl:pl-7.5">
                {status.name}
              </TableCell>
              <TableCell>{status.code ?? "-"}</TableCell>
              <TableCell className="xl:pr-7.5">
                <div className="flex justify-end gap-2 items-center">
                  <button
                    className="hover:text-primary"
                    onClick={() => handleEdit(status)}
                  >
                    <span className="sr-only">Edit Status</span>
                    <PencilSquareIcon />
                  </button>
                  <button
                    className="hover:text-red-500"
                    onClick={() => handleDelete(status.id)}
                  >
                    <span className="sr-only">Delete Status</span>
                    <TrashIcon />
                  </button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {filteredStatuses.length === 0 && (
        <div className="flex items-center justify-center p-8">
          <div className="text-lg">No product statuses found.</div>
        </div>
      )}

      {/* Dialog Form */}
      <Dialog
        open={isOpen}
        onClose={handleDialogClose}
        className="fixed z-10 inset-0 overflow-y-auto"
      >
        <div
          className="fixed inset-0 bg-black/30 flex w-screen items-center justify-center p-4"
          aria-hidden="true"
        >
          <DialogPanel className="mx-auto w-full max-w-md rounded bg-white p-6 shadow-lg">
            <DialogTitle className="text-lg font-medium text-gray-900 mb-4">
              {isEdit ? "Edit Status" : "Add Status"}
            </DialogTitle>
            <Description>
              {isEdit ? "แก้ไขข้อมูลสถานะสินค้า" : "กรุณากรอกข้อมูลสถานะสินค้าใหม่"}
            </Description>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={newStatus.name}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="code"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Code
                </label>
                <input
                  type="text"
                  id="code"
                  name="code"
                  value={newStatus.code}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-2 text-dark outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-2 p-4">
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
                  onClick={handleDialogClose}
                />
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
