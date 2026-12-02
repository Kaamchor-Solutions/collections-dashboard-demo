const enc = (value: string) => encodeURIComponent(value)

export const paths = {
  overview: () => '/',
  queue: (search = '') => `/queue${search ? `?${search.replace(/^\?/, '')}` : ''}`,
  offices: () => '/offices',
  office: (officeId: string) => `/offices/${enc(officeId)}`,
  client: (accountId: string) => `/clients/${enc(accountId)}`,
  invoice: (invoiceId: string) => `/invoices/${enc(invoiceId)}`,
  intake: () => '/intake',
  assistant: () => '/assistant',
}
