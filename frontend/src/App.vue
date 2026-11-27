
<script setup lang="ts">
import { ref, computed } from 'vue'
import UserManagement from './components/UserManagement.vue'
import MedicineInventory from './components/MedicineInventory.vue'

const activePage = ref('Dashboard')

interface Medicine {
  id: number
  name: string
  category: string
  barcode: string
  quantity: number
  minimumStock: number
  branch: string
  expiry: string
}

const medicines = ref<Medicine[]>([
  { id: 1, name: 'Paracetamol 500mg', category: 'Pain Relief', barcode: '100001', quantity: 450, minimumStock: 100, branch: 'Main Branch', expiry: '2027-08-15' },
  { id: 2, name: 'Amoxicillin 500mg', category: 'Antibiotic', barcode: '100002', quantity: 35, minimumStock: 100, branch: 'Main Branch', expiry: '2027-04-10' },
  { id: 3, name: 'Ibuprofen 400mg', category: 'Pain Relief', barcode: '100003', quantity: 180, minimumStock: 50, branch: 'Branch 2', expiry: '2027-11-20' },
  { id: 4, name: 'Vitamin C 1000mg', category: 'Vitamins', barcode: '100004', quantity: 20, minimumStock: 80, branch: 'Branch 2', expiry: '2027-02-28' },
  { id: 5, name: 'Cetirizine 10mg', category: 'Allergy', barcode: '100005', quantity: 200, minimumStock: 50, branch: 'Main Branch', expiry: '2028-01-12' }
])

const search = ref('')
const selectedBranch = ref('All Branches')

const filteredMedicines = computed(() => {
  return medicines.value.filter(medicine => {
    const matchesSearch =
      medicine.name.toLowerCase().includes(search.value.toLowerCase()) ||
      medicine.barcode.includes(search.value)

    const matchesBranch =
      selectedBranch.value === 'All Branches' ||
      medicine.branch === selectedBranch.value

    return matchesSearch && matchesBranch
  })
})

const totalUnits = computed(() =>
  medicines.value.reduce((sum, medicine) => sum + medicine.quantity, 0)
)

const lowStock = computed(() =>
  medicines.value.filter(medicine =>
    medicine.quantity <= medicine.minimumStock
  ).length
)

function receiveStock(id: number) {
  const medicine = medicines.value.find(item => item.id === id)
  if (!medicine) return

  const amount = Number(prompt(`Enter units received for ${medicine.name}:`))

  if (!Number.isInteger(amount) || amount <= 0) {
    alert('Enter a valid positive whole number.')
    return
  }

  medicine.quantity += amount
  alert('Stock received successfully.')
}
</script>

<template>
  <div class="app">
    <aside class="sidebar">
      <div class="brand">
        <div class="logo">P</div>
        <div>
          <h2>PharmaCore</h2>
          <small>PHARMACY MANAGEMENT</small>
        </div>
      </div>

      <p class="menu-title">MAIN MENU</p>
      <nav>
  <a
    :class="{ active: activePage === 'Dashboard' }"
    @click="activePage = 'Dashboard'"
  >▦ Dashboard</a>

  <a
    :class="{ active: activePage === 'Medicine Inventory' }"
    @click="activePage = 'Medicine Inventory'"
  >▤ Medicine Inventory</a>

  <a>⇄ Stock Transfers</a>
  <a>▧ Stock Receiving</a>
  <a>⚕ Dispensing</a>
  <a>▥ Reports</a>

  <a
    :class="{ active: activePage === 'User Management' }"
    @click="activePage = 'User Management'"
  >♙ User Management</a>
</nav>

      <div class="sidebar-bottom">
        <p class="menu-title">SYSTEM</p>
        <a>⚙ Settings</a>
        <div class="user">
          <div class="avatar">JB</div>
          <div>
            <strong>Administrator</strong>
            <small>System Admin</small>
          </div>
        </div>
      </div>
    </aside>

    <main class="main">
     <template v-if="activePage === 'User Management'">
  <UserManagement />
</template>

<template v-else-if="activePage === 'Medicine Inventory'">
  <MedicineInventory />
</template>

<template v-else>
      <header>
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your pharmacy management system.</p>
        </div>
        <span class="online">● System Online</span>
      </header>

      <section class="welcome">
        <div>
          <h2>Inventory Overview</h2>
          <p>Monitor medicines and stock across your branches.</p>
        </div>
        <select v-model="selectedBranch">
          <option>All Branches</option>
          <option>Main Branch</option>
          <option>Branch 2</option>
        </select>
      </section>

      <section class="stats">
        <article class="stat">
          <span>Registered Medicines</span>
          <strong>{{ medicines.length }}</strong>
          <small>Products in catalogue</small>
        </article>

        <article class="stat">
          <span>Total Stock Units</span>
          <strong>{{ totalUnits.toLocaleString() }}</strong>
          <small>Across all branches</small>
        </article>

        <article class="stat warning">
          <span>Low Stock Alerts</span>
          <strong>{{ lowStock }}</strong>
          <small>Require replenishment</small>
        </article>

        <article class="stat">
          <span>Branches</span>
          <strong>2</strong>
          <small>Connected locations (demo)</small>
        </article>
      </section>

      <section class="inventory">
        <div class="section-heading">
          <div>
            <h2>Medicine Inventory</h2>
            <p>Search and monitor registered medicines.</p>
          </div>
          <input
            v-model="search"
            placeholder="Search medicine or barcode..."
          />
        </div>

        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Category</th>
                <th>Branch</th>
                <th>Quantity</th>
                <th>Expiry</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="medicine in filteredMedicines" :key="medicine.id">
                <td>
                  <strong>{{ medicine.name }}</strong>
                  <small>Barcode: {{ medicine.barcode }}</small>
                </td>
                <td>{{ medicine.category }}</td>
                <td>{{ medicine.branch }}</td>
                <td>{{ medicine.quantity }}</td>
                <td>{{ medicine.expiry }}</td>
                <td>
                  <span
                    :class="medicine.quantity <= medicine.minimumStock ? 'low' : 'good'"
                  >
                    {{ medicine.quantity <= medicine.minimumStock ? 'Low Stock' : 'In Stock' }}
                  </span>
                </td>
                <td>
                  <button @click="receiveStock(medicine.id)">Receive</button>
                </td>
              </tr>

              <tr v-if="filteredMedicines.length === 0">
                <td colspan="7" class="empty">No medicines found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <footer>
        PharmaCore | Pharmacy Management System | Development Prototype
      </footer>
      </template>
    </main>
  </div>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
  background: #f4f7fb;
  color: #25354b;
}

.app {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 245px;
  flex-shrink: 0;
  background: #142b49;
  color: white;
  padding: 25px 18px;
  display: flex;
  flex-direction: column;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 45px;
}

.logo {
  background: #269b83;
  padding: 12px 15px;
  border-radius: 9px;
  font-size: 23px;
  font-weight: bold;
}

.brand h2 {
  margin: 0 0 5px;
  font-size: 20px;
}

.brand small {
  font-size: 9px;
  color: #b7c9dc;
}

.menu-title {
  font-size: 10px;
  color: #9fb3ca;
  letter-spacing: 1.4px;
  margin: 0 0 13px 9px;
}

nav {
  display: grid;
  gap: 8px;
}

nav a,
.sidebar-bottom a {
  color: #d5e0ec;
  text-decoration: none;
  padding: 13px 10px;
  border-radius: 7px;
  font-size: 13px;
}

nav a.active {
  background: #236b68;
  color: white;
}

.sidebar-bottom {
  margin-top: auto;
}

.user {
  display: flex;
  align-items: center;
  gap: 10px;
  border-top: 1px solid #40536b;
  padding-top: 18px;
  margin-top: 20px;
}

.avatar {
  background: #e8ad50;
  color: #142b49;
  padding: 10px;
  border-radius: 50%;
  font-weight: bold;
}

.user strong,
.user small {
  display: block;
  font-size: 12px;
}

.user small {
  color: #aebfd2;
  margin-top: 4px;
}

.main {
  flex: 1;
  min-width: 0;
  padding: 30px 38px;
}

header,
.welcome,
.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

header h1 {
  margin: 0 0 7px;
  font-size: 26px;
}

header p,
.welcome p,
.section-heading p {
  color: #7c899a;
  font-size: 13px;
  margin: 0;
}

.online {
  color: #23836e;
  font-size: 12px;
}

.welcome,
.stat,
.inventory {
  background: white;
  border: 1px solid #e8edf3;
  border-radius: 10px;
}

.welcome {
  padding: 22px;
  margin-top: 28px;
}

.welcome h2,
.section-heading h2 {
  margin: 0 0 7px;
  font-size: 17px;
}

select,
input {
  padding: 11px 13px;
  border: 1px solid #dce3eb;
  border-radius: 7px;
  background: white;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 17px;
  margin: 22px 0;
}

.stat {
  padding: 20px;
}

.stat span,
.stat small {
  display: block;
  color: #7d899a;
  font-size: 12px;
}

.stat strong {
  display: block;
  font-size: 29px;
  margin: 13px 0 7px;
}

.warning strong {
  color: #cf8b2d;
}

.inventory {
  padding: 24px;
}

.section-heading {
  margin-bottom: 22px;
}

.section-heading input {
  width: 270px;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
}

th {
  background: #f7f9fc;
  color: #718096;
  font-size: 11px;
  padding: 14px 12px;
}

td {
  padding: 16px 12px;
  border-bottom: 1px solid #edf0f4;
  font-size: 12px;
}

td small {
  display: block;
  color: #8995a5;
  margin-top: 5px;
}

.good,
.low {
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 10px;
}

.good {
  background: #e3f5ed;
  color: #208365;
}

.low {
  background: #fff0df;
  color: #bd7921;
}

button {
  background: #246b68;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 8px 12px;
  cursor: pointer;
}

.empty {
  text-align: center;
  color: #8994a3;
  padding: 30px;
}

footer {
  text-align: center;
  color: #98a2b1;
  font-size: 11px;
  margin-top: 25px;
}

@media (max-width: 1000px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .main {
    padding: 22px;
  }
}

@media (max-width: 650px) {
  .sidebar {
    width: 65px;
    padding: 15px 7px;
  }

  .brand h2,
  .brand small,
  .menu-title,
  nav a:not(.active),
  .sidebar-bottom {
    display: none;
  }

  .main {
    padding: 16px;
  }

  header,
  .welcome,
  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .stats {
    grid-template-columns: 1fr 1fr;
    gap: 9px;
  }

  .stat {
    padding: 13px;
  }

  .section-heading input {
    width: 100%;
  }
}
</style>
