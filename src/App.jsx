import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('products')
    return saved ? JSON.parse(saved) : [
      'Milk - Rs. 220',
      'Bread - Rs. 180',
      'Eggs - Rs. 360',
      'Sugar - Rs. 150',
      'Tea - Rs. 950'
    ]
  })
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [search, setSearch] = useState('')
  const [dark, setDark] = useState(false)
  const [editingIndex, setEditingIndex] = useState(-1)
  const [editName, setEditName] = useState('')
  const [editPrice, setEditPrice] = useState('')

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products))
  }, [products])

  function addProduct() {
    if (name === '' || price === '') return
    setProducts([...products, name + ' - Rs. ' + price])
    setName('')
    setPrice('')
  }

  function deleteProduct(indexToDelete) {
    setProducts(products.filter((product, index) => index !== indexToDelete))
  }

  function startEdit(index) {
    setEditingIndex(index)
    setEditName(products[index].split(' - ')[0])
    setEditPrice(products[index].split('Rs. ')[1])
  }

  function saveEdit() {
    if (editName === '' || editPrice === '') return
    const updated = [...products]
    updated[editingIndex] = editName + ' - Rs. ' + editPrice
    setProducts(updated)
    setEditingIndex(-1)
  }

  const totalSales = products.reduce((sum, product) => {
    const number = product.split('Rs. ')[1]
    return sum + Number(number || 0)
  }, 0)

  const maxPrice = Math.max(...products.map((product) => {
    return Number(product.split('Rs. ')[1] || 0)
  }))

  return (
    <div className={dark ? 'container dark' : 'container'}>
      <h1>Superstore Dashboard</h1>
      <p>Meri pehli React website</p>
      <button className="dark-btn" onClick={() => setDark(!dark)}>
        {dark ? 'Light Mode' : 'Dark Mode'}
      </button>

      <div className="cards">
        <div className="card">
          <h2>Total Sales</h2>
          <p>Rs. {totalSales}</p>
        </div>
        <div className="card">
          <h2>Total Orders</h2>
          <p>342</p>
        </div>
        <div className="card">
          <h2>Total Products</h2>
          <p>{products.length}</p>
        </div>
      </div>

      <div className="products">
        <h2>Products</h2>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search karo..."
          className="search"
        />

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Product ka naam"
        />
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Qeemat"
          type="number"
        />
        <button onClick={addProduct}>Add</button>

        {products.map((product, index) => {
          if (!product.toLowerCase().includes(search.toLowerCase())) return null

          if (index === editingIndex) {
            return (
              <p key={index}>
                <input
                  className="edit-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <input
                  className="edit-input"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  type="number"
                />
                <button onClick={saveEdit}>Save</button>
              </p>
            )
          }

          return (
            <p key={index}>
{product.includes('Milk') ? '🥛 ' : product.includes('Bread') ? '🍞 ' : product.includes('Eggs') ? '🥚 ' : product.includes('Rice') ? '🍚 ' : product.includes('Sugar') ? '🍬 ' : '🛒 '}{product}              <button onClick={() => startEdit(index)}>Edit</button>
              <button onClick={() => deleteProduct(index)}>Delete</button>
            </p>
          )
        })}
      </div>

      <div className="products chart">
        <h2>Price Chart</h2>
        {products.map((product, index) => {
          const productName = product.split(' - ')[0]
          const productPrice = Number(product.split('Rs. ')[1] || 0)
          const width = (productPrice / maxPrice) * 100
          return (
            <div className="chart-row" key={index}>
              <span>{productName}</span>
              <div className="bar" style={{ width: width + '%' }}></div>
              <span>Rs. {productPrice}</span>
            </div>
          )
        })}
      </div>
      <footer><p>Made with love by Zaima</p></footer>
    </div>
  )
}

export default App