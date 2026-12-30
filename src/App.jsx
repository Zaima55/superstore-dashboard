import { useEffect, useState } from 'react'

function parseCSV(text) {
  const rows = []
  let row = [], val = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1]
    if (q && c === '"' && n === '"') { val += '"'; i++ }
    else if (c === '"') q = !q
    else if (c === ',' && !q) { row.push(val); val = '' }
    else if ((c === '\n' || c === '\r') && !q) {
      if (c === '\r' && n === '\n') i++
      row.push(val); val = ''
      if (row.length > 1) rows.push(row)
      row = []
    } else val += c
  }
  if (val || row.length) { row.push(val); rows.push(row) }
  const head = rows[0].map(h => h.trim())
  return rows.slice(1).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] || ''])))
}

export default function App() {
  const [data, setData] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(import.meta.env.BASE_URL + 'Superstore.csv')
      .then(r => { if (!r.ok) throw new Error('CSV file not found'); return r.text() })
      .then(t => setData(parseCSV(t)))
      .catch(e => setError(e.message))
  }, [])

  const num = v => parseFloat(String(v).replace(/[$,]/g, '')) || 0
  const sales = data.reduce((s, r) => s + num(r.Sales), 0)
  const profit = data.reduce((s, r) => s + num(r.Profit), 0)
  const orders = new Set(data.map(r => r['Order ID'])).size
  const qty = data.reduce((s, r) => s + num(r.Quantity), 0)

  const group = key => Object.entries(data.reduce((a, r) => {
    a[r[key]] = (a[r[key]] || 0) + num(r.Sales); return a
  }, {})).sort((a, b) => b[1] - a[1])

  const cats = group('Category')
  const regions = group('Region')
  const money = v => '$' + v.toLocaleString(undefined, { maximumFractionDigits: 0 })

  if (error) return <h2 style={{fontFamily:'sans-serif',padding:20}}>Error: {error}</h2>
  if (!data.length) return <h2 style={{fontFamily:'sans-serif',padding:20}}>Loading Superstore data...</h2>

  return (
    <div style={{fontFamily:'sans-serif',padding:24,background:'#f4f6fb',minHeight:'100vh'}}>
      <h1>Superstore Dashboard</h1>
      <p>Data source: Kaggle Superstore Dataset ({data.length.toLocaleString()} records)</p>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:16}}>
        {[['Total Sales', money(sales)], ['Total Profit', money(profit)], ['Total Orders', orders.toLocaleString()], ['Quantity Sold', qty.toLocaleString()]].map(([t,v]) => (
          <div key={t} style={{background:'#fff',padding:20,borderRadius:12}}>
            <div style={{color:'#666'}}>{t}</div>
            <div style={{fontSize:28,fontWeight:'bold'}}>{v}</div>
          </div>
        ))}
      </div>

      <h2>Sales by Category</h2>
      {cats.map(([name, v]) => (
        <div key={name} style={{marginBottom:12}}>
          <div>{name}: <b>{money(v)}</b></div>
          <div style={{height:18,background:'#4f46e5',borderRadius:6,width:(v/cats[0][1]*100)+'%'}} />
        </div>
      ))}

      <h2>Sales by Region</h2>
      {regions.map(([name, v]) => (
        <div key={name} style={{background:'#fff',padding:14,borderRadius:10,marginBottom:10,display:'flex',justifyContent:'space-between'}}>
          <span>{name}</span><b>{money(v)}</b>
        </div>
      ))}
    </div>
  )
}