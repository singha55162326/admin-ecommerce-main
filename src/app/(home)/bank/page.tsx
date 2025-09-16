import Breadcrumb from '@/components/Breadcrumbs/Breadcrumb'
import BankManagement from '@/components/Tables/bank-management'
import React from 'react'

export default function page() {
  return (
      <>
            <Breadcrumb pageName="Bank Management" />
            <div className='space-y-10'>
             <BankManagement/>
            </div>
        </>
  )
}