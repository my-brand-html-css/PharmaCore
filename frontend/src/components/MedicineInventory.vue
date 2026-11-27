
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'

interface Batch {
  id: string
  batchNumber: string
  quantity: number
  expiryDate: string
  branch: { name: string }
}

interface Medicine {
  id: string
  name: string
  genericName?: string
  category?: string
  strength?: string
  dosageForm?: string
  sellingPrice: number
  reorderLevel: number
  stockBatches: Batch[]
}

interface Branch {
  id: string
  name: string
}

const API = 'https://pharmacore-m0r7.onrender.com/api'

const medicines = ref<Medicine[]>([])
const branches = ref<Branch[]>([])
const loading = ref(false)
const error = ref('')

const showForm = ref(false)
const showStockForm = ref(false)
const showTransferForm = ref(false)

const transferForm = ref({
  medicineId: '',
  sourceBranchId: '',
  destinationBranchId: '',
  quantity: 1
})

const stockForm = ref({
  medicineId: '',
  batchNumber: '',
  quantity: 0,
  unitCost: 0,
  expiryDate: '',
  branchId: ''
})

const form = ref({
  name: '',
  genericName: '',
  category: '',
  strength: '',
  dosageForm: 'Tablet',
  manufacturer: '',
  sellingPrice: 0,
  reorderLevel: 10,
  batchNumber: '',
  quantity: 0,
  unitCost: 0,
  expiryDate: '',
  branchId: ''
})

const totalStock = computed(() =>
  medicines.value.reduce(
    (total, medicine) =>
      total + medicine.stockBatches.reduce(
        (sum, batch) => sum + batch.quantity, 0
      ), 0
  )
)

async function loadData() {
  loading.value = true
  error.value = ''

  try {
    const [medicineResponse, branchResponse] = await Promise.all([
      axios.get(`${API}/medicines`),
      axios.get(`${API}/branches`)
    ])

    medicines.value = medicineResponse.data
    branches.value = branchResponse.data
  } catch {
    error.value = 'Unable to load inventory. Check that the backend is running.'
  } finally {
    loading.value = false
  }
}

async function addMedicine() {
  try {
    await axios.post(`${API}/medicines`, form.value)

    showForm.value = false

    form.value = {
      name: '',
      genericName: '',
      category: '',
      strength: '',
      dosageForm: 'Tablet',
      manufacturer: '',
      sellingPrice: 0,
      reorderLevel: 10,
      batchNumber: '',
      quantity: 0,
      unitCost: 0,
      expiryDate: '',
      branchId: ''
    }

    await loadData()
    alert('Medicine registered successfully!')
  } catch {
    alert('Could not register medicine. Check the information and try again.')
  }
}

async function receiveStock() {
  try {
    await axios.post(
      `${API}/medicines/${stockForm.value.medicineId}/stock`,
      {
        batchNumber: stockForm.value.batchNumber,
        quantity: stockForm.value.quantity,
        unitCost: stockForm.value.unitCost,
        expiryDate: stockForm.value.expiryDate,
        branchId: stockForm.value.branchId
      }
    )

    showStockForm.value = false

    stockForm.value = {
      medicineId: '',
      batchNumber: '',
      quantity: 0,
      unitCost: 0,
      expiryDate: '',
      branchId: ''
    }

    await loadData()
    alert('Stock received successfully!')
  } catch {
    alert('Could not receive stock. Check the information and try again.')
  }
}

async function transferStock() {
  try {
    await axios.post(
      `${API}/medicines/transfer`,
      transferForm.value
    )

    showTransferForm.value = false

    transferForm.value = {
      medicineId: '',
      sourceBranchId: '',
      destinationBranchId: '',
      quantity: 1
    }

    await loadData()
    alert('Stock transferred successfully!')
  } catch (error: any) {
    alert(error.response?.data?.message || 'Stock transfer failed.')
  }
}

onMounted(loadData)
</script>

<template>
  <div class="inventory">
    <div class="header">
      <div>
        <h1>Medicine Inventory</h1>
        <p>Manage medicines, batches and pharmacy stock.</p>
      </div>

      <div class="header-actions">
        <button @click="showTransferForm = !showTransferForm">
          Transfer Stock
        </button>
        <button @click="showStockForm = !showStockForm">
          + Receive Stock
        </button>
        <button @click="showForm = !showForm">
          + Add Medicine
        </button>
      </div>
    </div>

    <p v-if="loading">Loading inventory...</p>
    <p v-if="error" class="error">{{ error }}</p>

    <div class="stats">
      <div class="stat-card">
        <h3>Total Medicines</h3>
        <strong>{{ medicines.length }}</strong>
      </div>
      <div class="stat-card">
        <h3>Total Stock Units</h3>
        <strong>{{ totalStock }}</strong>
      </div>
      <div class="stat-card">
        <h3>Branches</h3>
        <strong>{{ branches.length }}</strong>
      </div>
    </div>

    <form v-if="showForm" class="form-card" @submit.prevent="addMedicine">
      <h2>Register Medicine</h2>
      <input v-model="form.name" placeholder="Medicine name" required />
      <input v-model="form.genericName" placeholder="Generic name" />
      <input v-model="form.category" placeholder="Category" />
      <input v-model="form.strength" placeholder="Strength" />
      <input v-model="form.manufacturer" placeholder="Manufacturer" />
      <input v-model.number="form.sellingPrice" type="number" placeholder="Selling price" required />
      <input v-model.number="form.reorderLevel" type="number" placeholder="Reorder level" required />
      <input v-model="form.batchNumber" placeholder="Batch number" required />
      <input v-model.number="form.quantity" type="number" placeholder="Initial quantity" required />
      <input v-model.number="form.unitCost" type="number" placeholder="Unit cost" required />
      <label>Expiry date</label>
      <input v-model="form.expiryDate" type="date" required />
      <select v-model="form.branchId" required>
        <option value="">Select branch</option>
        <option v-for="branch in branches" :key="branch.id" :value="branch.id">
          {{ branch.name }}
        </option>
      </select>
      <button type="submit">Save Medicine</button>
    </form>

    <form v-if="showStockForm" class="form-card" @submit.prevent="receiveStock">
      <h2>Receive Stock</h2>
      <select v-model="stockForm.medicineId" required>
        <option value="">Select medicine</option>
        <option v-for="medicine in medicines" :key="medicine.id" :value="medicine.id">
          {{ medicine.name }}
        </option>
      </select>
      <input v-model="stockForm.batchNumber" placeholder="Batch number" required />
      <input v-model.number="stockForm.quantity" type="number" min="1" placeholder="Quantity" required />
      <input v-model.number="stockForm.unitCost" type="number" min="0" placeholder="Unit cost" required />
      <label>Expiry date</label>
      <input v-model="stockForm.expiryDate" type="date" required />
      <select v-model="stockForm.branchId" required>
        <option value="">Select branch</option>
        <option v-for="branch in branches" :key="branch.id" :value="branch.id">
          {{ branch.name }}
        </option>
      </select>
      <button type="submit">Receive Stock</button>
    </form>

    <form v-if="showTransferForm" class="form-card" @submit.prevent="transferStock">
      <h2>Transfer Stock Between Branches</h2>
      <select v-model="transferForm.medicineId" required>
        <option value="">Select medicine</option>
        <option v-for="medicine in medicines" :key="medicine.id" :value="medicine.id">
          {{ medicine.name }}
        </option>
      </select>
      <select v-model="transferForm.sourceBranchId" required>
        <option value="">From branch</option>
        <option v-for="branch in branches" :key="branch.id" :value="branch.id">
          {{ branch.name }}
        </option>
      </select>
      <select v-model="transferForm.destinationBranchId" required>
        <option value="">To branch</option>
        <option v-for="branch in branches" :key="branch.id" :value="branch.id">
          {{ branch.name }}
        </option>
      </select>
      <input v-model.number="transferForm.quantity" type="number" min="1" placeholder="Quantity" required />
      <button type="submit">Confirm Transfer</button>
    </form>

    <div class="table-card">
      <h2>Medicine Records</h2>
      <table>
        
<thead>
  <tr>
    <th>Medicine</th>
    <th>Generic Name</th>
    <th>Category</th>
    <th>Selling Price</th>

    <th v-for="branch in branches" :key="branch.id">
      {{ branch.name }}
    </th>

    <th>Total Stock</th>
    <th>Stock Status</th>
  </tr>
</thead>

<tbody>
  <tr v-for="medicine in medicines" :key="medicine.id">
    <td>{{ medicine.name }}</td>
    <td>{{ medicine.genericName || '-' }}</td>
    <td>{{ medicine.category || '-' }}</td>
    <td>{{ medicine.sellingPrice }}</td>

    <td v-for="branch in branches" :key="branch.id">
      {{
        medicine.stockBatches
          .filter(batch => batch.branch.name === branch.name)
          .reduce((sum, batch) => sum + batch.quantity, 0)
      }}
    </td>

    <td>
      {{
        medicine.stockBatches.reduce(
          (sum, batch) => sum + batch.quantity, 0
        )
      }}
    </td>

    <td>
      <span :class="medicine.stockBatches.reduce(
        (sum, batch) => sum + batch.quantity, 0
      ) <= medicine.reorderLevel ? 'low' : 'normal'">
        {{
          medicine.stockBatches.reduce(
            (sum, batch) => sum + batch.quantity, 0
          ) <= medicine.reorderLevel ? 'Low Stock' : 'Available'
        }}
      </span>
    </td>
  </tr>

  <tr v-if="medicines.length === 0">
    <td :colspan="6 + branches.length">
      No medicines registered yet.
    </td>
  </tr>
</tbody>
     
      </table>
    </div>
  </div>
</template>

<style scoped>
.inventory {
  padding: 24px;
  color: #243247;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
}

.header h1 {
  margin: 0;
}

.header p {
  color: #718096;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

button {
  padding: 10px 16px;
  border: 0;
  border-radius: 6px;
  background: #2457a7;
  color: white;
  cursor: pointer;
}

button:hover {
  background: #173f7e;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card, .form-card, .table-card {
  background: white;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.stat-card strong {
  font-size: 28px;
}

.form-card {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.form-card h2 {
  grid-column: 1 / -1;
}

input, select {
  padding: 11px;
  border: 1px solid #d5dce5;
  border-radius: 6px;
  width: 100%;
  box-sizing: border-box;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 12px;
  border-bottom: 1px solid #e5eaf0;
  text-align: left;
}

.low {
  color: #c0392b;
  font-weight: bold;
}

.normal {
  color: #218838;
  font-weight: bold;
}

.error {
  color: #c0392b;
}
</style>

