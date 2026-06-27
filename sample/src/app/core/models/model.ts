export interface MetadataField {
  key: string;
  label: string;
  type: 'text' | 'date' | 'number';
  placeholder?: string;
  required: boolean;
}

export interface DocumentTypeConfig {
  id: string;
  label: string;
  icon: string;
  workflowNote?: string;
  securityNote?: string;
  automationNote?: string;
  metadata: MetadataField[];
}

export interface DepartmentConfig {
  id: string;
  label: string;
  icon: string;
  context: string;
  dep: string;
  documentTypes: DocumentTypeConfig[];

}
export interface OfficeConfig {
  id: string;
  label: string;
  icon: string;
  departments: DepartmentConfig[];
}
export const OFFICE_CONFIG: OfficeConfig[] = [
  {
    id: 'corporate',
    label: 'Corporate Administration',
    icon: 'business',
    departments: [
      {
        id: 'hr',
        label: 'Human Resources',
        icon: 'people',
        context: 'corporate_administration',
        dep: 'human_resources',
        documentTypes: [
          {
            id: 'employee_contract',
            label: 'employee_contract',
            icon: 'description',
            workflowNote: 'Requires digital signature routing before filing.',
            metadata: [
              { key: 'employee_id', label: 'Employee ID', type: 'text',
                placeholder: 'e.g. ND-1002', required: true },
              { key: 'full_name', label: 'Full Name', type: 'text',
                placeholder: 'e.g. John Doe', required: true },
              { key: 'start_date', label: 'Start Date', type: 'date',
                required: true },
              { key: 'office_location', label: 'Office Location', type: 'text',
                placeholder: 'Kalamassery / Edachira / Lulu', required: true }
            ]
          },
          {
            id: 'performance_reviews',
            label: 'performance_reviews',
            icon: 'star_rate',
            securityNote: 'Highly restricted — HR eyes only.',
            metadata: [
              { key: 'employee_id', label: 'Employee ID', type: 'text',
                placeholder: 'e.g. ND-1002', required: true },
              { key: 'review_year', label: 'Review Year', type: 'number',
                placeholder: 'e.g. 2026', required: true },
              { key: 'manager_name', label: 'Manager Name', type: 'text',
                placeholder: 'e.g. Jane Smith', required: true }
            ]
          },
          {
  id: 'identification_documents',
  label: 'identification_documents',
  icon: 'badge',
  automationNote: 'System alerts 30 days before expiry.',
  metadata: [
    { key: 'employee_id', label: 'Employee ID', type: 'text' as const,
      placeholder: 'e.g. ND-1002', required: true },
    { key: 'id_aadhar', label: 'Aadhar Number', type: 'text' as const,
      placeholder: 'e.g. 1234-5678-9012', required: false },
    { key: 'id_passport', label: 'Passport Number', type: 'text' as const,
      placeholder: 'e.g. N1234567', required: false },
    { key: 'expiry_date', label: 'Expiry Date', type: 'date' as const,
      required: true }
  ]
}
        ]
      },
      {
  id: 'finance',
  label: 'Finance & Accounting',
  icon: 'account_balance',
  context: 'corporate_administration',
  dep: 'finance_accounting',
  documentTypes: [
    {
      id: 'invoice_purchase_order',
      label: 'invoice_purchase_order',
      icon: 'receipt_long',
      workflowNote: 'Routes through AP approval process.',
      metadata: [
        { key: 'vendor_name', label: 'Vendor Name', type: 'text' as const,
          placeholder: 'e.g. Acme Corp', required: true },
        { key: 'invoice_number', label: 'Invoice Number', type: 'text' as const,
          placeholder: 'e.g. INV-2026-001', required: true },
        { key: 'amount', label: 'Amount', type: 'number' as const,
          placeholder: 'e.g. 5000', required: true },
        { key: 'po_number', label: 'PO Number', type: 'text' as const,
          placeholder: 'e.g. PO-2026-001', required: false },
        { key: 'invoice_remarks', label: 'Remarks', type: 'text' as const,
          placeholder: 'Any notes', required: false }
      ]
    }
  ]
}
    ]
  }
  
];