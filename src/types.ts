export interface User {
  id: number;
  name: string;
  it_code: string;
  role: 'admin' | 'agent' | 'viewer';
}

export interface CaseRecord {
  id: number;
  customer_name: string;
  serial_number: string;
  case_number: string;
  received_from?: string;
  received_date?: string;
  resolved_date?: string;
  product?: string;
  product_description?: string;
  issue_description?: string;
  escalation_reason?: string;
  resolution?: string;
  work_order?: string;
  part_dispatched?: string;
  fixed_date?: string;
  action_plan?: string;
  remarks?: string;
  added_on?: string;
  last_modified?: string;
  version?: number;
  parent_case_id?: number;
}
