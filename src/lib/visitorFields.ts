export type VisitorRow = Record<string, unknown>;

export type FieldDef = {
  label: string;
  keys: string[]; // ordered preference
};

export type SectionDef = {
  title: string;
  fields: FieldDef[];
};

export const VISITOR_SECTIONS: SectionDef[] = [
  {
    title: "Visitor Information",
    fields: [
      { label: "Visitor Name", keys: ["name", "visitor_name", "full_name"] },
      { label: "Visitor Owner", keys: ["owner", "visitor_owner", "owner_name"] },
      { label: "Center", keys: ["center", "centre", "branch", "location"] },
      { label: "Date of Entry", keys: ["date_of_entry", "entry_date", "created_at"] },
      { label: "Date of visit", keys: ["date_of_visit", "visit_date"] },
      { label: "Date of followup", keys: ["date_of_followup", "followup_date", "next_followup_date"] },
      { label: "Phone", keys: ["phone", "mobile", "phone_number"] },
      { label: "Email", keys: ["email", "email_address"] },
      { label: "Address", keys: ["address", "full_address"] },
      { label: "Telecaller", keys: ["telecaller", "telecaller_name"] },
      { label: "Visit Reason", keys: ["visit_reason", "reason_for_visit", "reason"] },
      { label: "Hearing aid status", keys: ["hearing_aid_status", "ha_status"] },
      { label: "Remarks", keys: ["remarks", "notes", "comment"] },
      { label: "TIME", keys: ["time", "visit_time"] },
      {
        label: "Basic Details Filled By?",
        keys: ["basic_details_filled_by", "details_filled_by", "filled_by"],
      },
      {
        label: "Hearing Aid Used For Trial",
        keys: ["hearing_aid_used_for_trial", "trial_hearing_aid", "trial_ha"],
      },
      { label: "Reference", keys: ["reference", "referral", "source"] },
      { label: "Assign To", keys: ["assign_to", "assigned_to", "assignee"] },
      {
        label: "Review Taken (if no then why?)",
        keys: ["review_taken_reason", "review_taken_if_no_then_why", "review_taken_note"],
      },
      {
        label: "Review taken by whom?",
        keys: ["review_taken_by", "review_by"],
      },
    ],
  },
  {
    title: "Clinical Details",
    fields: [
      { label: "Patient's Age", keys: ["patient_age", "age"] },
      { label: "Symptoms", keys: ["symptoms", "chief_complaint"] },
      { label: "Rinne test", keys: ["rinne_test", "rinne"] },
      { label: "Weber's test", keys: ["webers_test", "weber_test", "weber"] },
      { label: "Test name", keys: ["test_name", "audiology_test_name"] },
      {
        label: "Test Details filled by?",
        keys: ["test_details_filled_by", "test_filled_by"],
      },
      {
        label: "Amount received for Test",
        keys: ["amount_received_for_test", "test_amount_received", "test_amount"],
      },
      { label: "Name of Accessory", keys: ["name_of_accessory", "accessory_name"] },
      { label: "Details of accessory", keys: ["details_of_accessory", "accessory_details"] },
      { label: "FOC", keys: ["foc", "accessory_foc"] },
      { label: "Amount of accessory", keys: ["amount_of_accessory", "accessory_amount"] },
      { label: "Quantity", keys: ["quantity", "accessory_quantity"] },
      {
        label: "Reason for Programming",
        keys: ["reason_for_programming", "programming_reason"],
      },
      {
        label: "Name of Hearing Aid",
        keys: ["name_of_hearing_aid", "hearing_aid_name", "ha_name"],
      },
      { label: "Date of purchase", keys: ["date_of_purchase", "purchase_date"] },
      {
        label: "Satisfied with Programming",
        keys: ["satisfied_with_programming", "programming_satisfied"],
      },
    ],
  },
  {
    title: "Hearing Aid Sale",
    fields: [
      { label: "Trial period", keys: ["trial_period", "trial"] },
      { label: "Warranty ?", keys: ["warranty", "warranty_status", "warranty_period"] },
      { label: "Who sold?", keys: ["who_sold", "sold_by", "salesperson"] },
      { label: "Date of sale", keys: ["date_of_sale", "sale_date"] },
      { label: "Ear", keys: ["ear", "ear_side"] },
      { label: "Payment Done", keys: ["payment_done", "payment_amount", "amount_paid"] },
      {
        label: "Date of Due Payment 1",
        keys: ["date_of_due_payment_1", "due_payment_1_date"],
      },
      {
        label: "Date of Due Payment 2",
        keys: ["date_of_due_payment_2", "due_payment_2_date"],
      },
      {
        label: "Date of Due Payment 3",
        keys: ["date_of_due_payment_3", "due_payment_3_date"],
      },
      { label: "Discount > 50%", keys: ["discount_gt_50", "discount_over_50"] },
      { label: "Who Permitted ?", keys: ["who_permitted", "permitted_by", "approved_by"] },
      {
        label: "Sales Details filled by?",
        keys: ["sales_details_filled_by", "sales_filled_by"],
      },
      {
        label: "Name of Hearing Aid",
        keys: ["name_of_hearing_aid", "hearing_aid_name", "ha_name"],
      },
    ],
  },
];

export function keysUsedBySections(sections: SectionDef[]): Set<string> {
  const used = new Set<string>();
  for (const section of sections) {
    for (const field of section.fields) {
      for (const k of field.keys) used.add(k);
    }
  }
  return used;
}

