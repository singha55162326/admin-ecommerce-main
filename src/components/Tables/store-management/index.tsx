import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { compactFormat, standardFormat } from '@/lib/format-number'
import React from 'react'
import Image from 'next/image'
import { data } from 'tailwindcss/defaultTheme'
import { cn } from '@/lib/utils'
import { getTopChannels } from '../fetch'
import { ChevronUpIcon, SearchIcon, UploadIcon } from '@/assets/icons'
import { Button } from '@/components/ui-elements/button'

export default async function StoreManagement({ className }: { className?: string }) {
    const data = await getTopChannels();

    return (
        <div className="rounded-[10px] border border-stroke bg-white p-4 shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card sm:p-7.5">
            <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-4 sm:py-5'>
                {/* This new div groups the search input and the button, aligning them to the right */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative w-full max-w-[300px]">
                        <input
                            type="search"
                            placeholder="Search"
                            className="flex w-full items-center gap-3.5 rounded border bg-gray-2 py-3 pl-[53px] pr-5 outline-none transition-colors focus-visible:border-primary dark:border-dark-3 dark:bg-dark-2 dark:hover:border-dark-4 dark:hover:bg-dark-3 dark:hover:text-dark-6 dark:focus-visible:border-primary"
                        />

                        <SearchIcon className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 max-[1015px]:size-5" />
                    </div>
                    <Button
                        label="Add_Store"
                        variant="primary"
                        shape="rounded"
                        size="small"
                        icon={<UploadIcon />}
                    />
                </div>
            </div>
            <Table>
                <TableHeader>
                    <TableRow className="border-none uppercase [&>th]:text-center">
                        <TableHead className="min-w-[120px] !text-left">Store</TableHead>
                        <TableHead>Follow</TableHead>
                        <TableHead className="!text-right">Profit</TableHead>
                        <TableHead>Sales</TableHead>
                        <TableHead>Rating Score</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {data.map((channel, i) => (
                        <TableRow
                            className="text-center text-base font-medium text-dark dark:text-white"
                            key={channel.name + i}
                        >
                            <TableCell className="flex min-w-fit items-center gap-3">
                                <Image
                                    src={channel.logo}
                                    className="size-8 rounded-full object-cover"
                                    width={40}
                                    height={40}
                                    alt={channel.name + " Logo"}
                                    role="presentation"
                                />
                                <div className="">{channel.name}</div>
                            </TableCell>

                            <TableCell>{compactFormat(channel.visitors)}</TableCell>

                            <TableCell className="!text-right text-green-light-1">
                                ${standardFormat(channel.revenues)}
                            </TableCell>

                            <TableCell>{channel.sales}</TableCell>

                            <TableCell>{channel.conversion}%</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}


