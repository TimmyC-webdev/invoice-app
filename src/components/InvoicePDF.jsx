import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const s = StyleSheet.create({
  page:      { fontFamily: 'Helvetica', fontSize: 10, color: '#1A1A18', padding: 48, backgroundColor: '#fff' },
  row:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heading:   { fontSize: 26, fontFamily: 'Helvetica-Bold', letterSpacing: -0.5, marginBottom: 2 },
  label:     { fontSize: 8, color: '#8A8A84', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 3 },
  muted:     { color: '#8A8A84' },
  bold:      { fontFamily: 'Helvetica-Bold' },
  divider:   { borderBottomWidth: 1, borderBottomColor: '#E8E8E4', marginVertical: 20 },
  tableHead: { flexDirection: 'row', backgroundColor: '#F8F8F6', padding: '8 12', borderRadius: 4, marginBottom: 4 },
  tableRow:  { flexDirection: 'row', padding: '10 12', borderBottomWidth: 1, borderBottomColor: '#F0F0EC' },
  col1:      { flex: 3 },
  col2:      { flex: 1, textAlign: 'center' },
  col3:      { flex: 1, textAlign: 'right' },
  col4:      { flex: 1, textAlign: 'right' },
  totalRow:  { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6 },
  totalBox:  { width: 200 },
  totalLine: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  badge:     { fontSize: 8, padding: '3 8', borderRadius: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
})

const statusColors = {
  draft:   { bg: '#F3F4F6', text: '#6B7280' },
  sent:    { bg: '#EFF6FF', text: '#2563EB' },
  paid:    { bg: '#F0FDF4', text: '#16A34A' },
  overdue: { bg: '#FEF2F2', text: '#DC2626' },
}

export default function InvoicePDF({ form, items, subtotal, taxAmt, grandTotal, client }) {
  const sc = statusColors[form.status] || statusColors.draft

  return (
    <Document>
      <Page size="A4" style={s.page}>

        {/* Header */}
        <View style={[s.row, { marginBottom: 40 }]}>
          <View>
            <Text style={s.heading}>Invoice</Text>
            <Text style={[s.muted, { fontSize: 11 }]}>#{form.number}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <View style={[s.badge, { backgroundColor: sc.bg, color: sc.text }]}>
              <Text style={{ color: sc.text }}>{form.status}</Text>
            </View>
          </View>
        </View>

        {/* From / To / Dates */}
        <View style={[s.row, { marginBottom: 32 }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>Billed to</Text>
            {client ? (
              <>
                <Text style={s.bold}>{client.name}</Text>
                {client.email   && <Text style={s.muted}>{client.email}</Text>}
                {client.address && <Text style={[s.muted, { marginTop: 2 }]}>{client.address}</Text>}
              </>
            ) : <Text style={s.muted}>No client</Text>}
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={s.label}>Issue date</Text>
            <Text style={{ marginBottom: 10 }}>{form.issue_date}</Text>
            {form.due_date && (
              <>
                <Text style={s.label}>Due date</Text>
                <Text>{form.due_date}</Text>
              </>
            )}
          </View>
        </View>

        <View style={s.divider} />

        {/* Line items table */}
        <View style={s.tableHead}>
          <Text style={[s.col1, s.label, { marginBottom: 0 }]}>Description</Text>
          <Text style={[s.col2, s.label, { marginBottom: 0, textAlign: 'center' }]}>Qty</Text>
          <Text style={[s.col3, s.label, { marginBottom: 0, textAlign: 'right' }]}>Unit price</Text>
          <Text style={[s.col4, s.label, { marginBottom: 0, textAlign: 'right' }]}>Amount</Text>
        </View>

        {items.filter(i => i.description).map((item, idx) => (
          <View key={idx} style={s.tableRow}>
            <Text style={s.col1}>{item.description}</Text>
            <Text style={s.col2}>{item.quantity}</Text>
            <Text style={s.col3}>£{Number(item.unit_price).toFixed(2)}</Text>
            <Text style={s.col4}>£{(item.quantity * item.unit_price).toFixed(2)}</Text>
          </View>
        ))}

        {/* Totals */}
        <View style={s.totalRow}>
          <View style={s.totalBox}>
            <View style={s.totalLine}>
              <Text style={s.muted}>Subtotal</Text>
              <Text>£{subtotal.toFixed(2)}</Text>
            </View>
            {Number(form.tax_rate) > 0 && (
              <View style={s.totalLine}>
                <Text style={s.muted}>Tax ({form.tax_rate}%)</Text>
                <Text>£{taxAmt.toFixed(2)}</Text>
              </View>
            )}
            <View style={[s.divider, { marginVertical: 8 }]} />
            <View style={s.totalLine}>
              <Text style={s.bold}>Total</Text>
              <Text style={[s.bold, { fontSize: 13 }]}>£{grandTotal.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        {form.notes && (
          <>
            <View style={[s.divider, { marginTop: 32 }]} />
            <Text style={[s.label, { marginBottom: 6 }]}>Notes</Text>
            <Text style={[s.muted, { lineHeight: 1.6 }]}>{form.notes}</Text>
          </>
        )}

      </Page>
    </Document>
  )
}
