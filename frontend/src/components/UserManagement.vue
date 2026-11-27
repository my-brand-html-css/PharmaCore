
<script setup lang="ts">
import { ref, computed } from 'vue'

type Role =
  | 'System Administrator'
  | 'Inventory Manager'
  | 'Branch Manager'
  | 'Pharmacist'
  | 'Inventory Officer'

interface StaffMember {
  id: number
  name: string
  role: Role
  branch: string
  status: 'Active' | 'Inactive'
}

const roles: Role[] = [
  'System Administrator',
  'Inventory Manager',
  'Branch Manager',
  'Pharmacist',
  'Inventory Officer'
]

const staff = ref<StaffMember[]>([
  { id: 1, name: 'José Bernardo', role: 'System Administrator', branch: 'Head Office', status: 'Active' },
  { id: 2, name: 'Yvone Gachara', role: 'Branch Manager', branch: 'Branch 1', status: 'Active' },
  { id: 3, name: 'Titus Kirui', role: 'Inventory Manager', branch: 'Head Office', status: 'Active' },
  { id: 4, name: 'Ganriel Gatuku', role: 'Pharmacist', branch: 'Branch 1', status: 'Active' },
  { id: 5, name: 'Maisha Kiraithe', role: 'Inventory Officer', branch: 'Branch 2', status: 'Active' }
])

const search = ref('')
const showForm = ref(false)
const editingId = ref<number | null>(null)
const name = ref('')
const role = ref<Role>('Inventory Officer')
const branch = ref('Branch 1')

const filteredStaff = computed(() =>
  staff.value.filter(person =>
    `${person.name} ${person.role} ${person.branch}`
      .toLowerCase()
      .includes(search.value.toLowerCase())
  )
)

function openAddForm() {
  editingId.value = null
  name.value = ''
  role.value = 'Inventory Officer'
  branch.value = 'Branch 1'
  showForm.value = true
}

function editStaff(person: StaffMember) {
  editingId.value = person.id
  name.value = person.name
  role.value = person.role
  branch.value = person.branch
  showForm.value = true
}

function saveStaff() {
  if (!name.value.trim()) {
    alert('Please enter the staff member name.')
    return
  }

  if (editingId.value !== null) {
    const person = staff.value.find(item => item.id === editingId.value)
    if (person) {
      person.name = name.value.trim()
      person.role = role.value
      person.branch = branch.value
    }
  } else {
    staff.value.push({
      id: Math.max(0, ...staff.value.map(item => item.id)) + 1,
      name: name.value.trim(),
      role: role.value,
      branch: branch.value,
      status: 'Active'
    })
  }

  showForm.value = false
}

function toggleStatus(person: StaffMember) {
  if (person.role === 'System Administrator') {
    alert('The primary administrator cannot be deactivated here.')
    return
  }

  person.status = person.status === 'Active' ? 'Inactive' : 'Active'
}
</script>

<template>
  <section class="users-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">PHARMACORE ADMINISTRATION</p>
        <h1>User Management</h1>
        <p class="subtitle">Manage staff accounts, roles and branch assignments.</p>
      </div>
      <button class="add-button" @click="openAddForm">+ Add New User</button>
    </header>

    <div class="stats">
      <article class="stat-card">
        <span>Total Staff</span>
        <strong>{{ staff.length }}</strong>
      </article>
      <article class="stat-card">
        <span>Active Users</span>
        <strong>{{ staff.filter(person => person.status === 'Active').length }}</strong>
      </article>
      <article class="stat-card">
        <span>Inactive Users</span>
        <strong>{{ staff.filter(person => person.status === 'Inactive').length }}</strong>
      </article>
    </div>

    <div class="table-card">
      <div class="table-heading">
        <div>
          <h2>Staff Directory</h2>
          <p>View and manage registered pharmacy personnel.</p>
        </div>
        <input v-model="search" placeholder="Search staff, role or branch..." />
      </div>

      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Staff Member</th>
              <th>Assigned Role</th>
              <th>Branch</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="person in filteredStaff" :key="person.id">
              <td class="person-name">{{ person.name }}</td>
              <td>{{ person.role }}</td>
              <td>{{ person.branch }}</td>
              <td>
                <span :class="['status', person.status.toLowerCase()]">
                  {{ person.status }}
                </span>
              </td>
              <td class="actions">
                <button class="edit-button" @click="editStaff(person)">Edit</button>
                <button
                  v-if="person.role !== 'System Administrator'"
                  class="status-button"
                  @click="toggleStatus(person)"
                >
                  {{ person.status === 'Active' ? 'Deactivate' : 'Activate' }}
                </button>
              </td>
            </tr>
            <tr v-if="filteredStaff.length === 0">
              <td colspan="5" class="empty">No staff members found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showForm" class="modal-backdrop" @click.self="showForm = false">
      <form class="user-form" @submit.prevent="saveStaff">
        <h2>{{ editingId !== null ? 'Edit Staff Member' : 'Add New User' }}</h2>

        <label>Full Name</label>
        <input v-model="name" placeholder="Enter full name" required />

        <label>Assigned Role</label>
        <select v-model="role">
          <option v-for="item in roles" :key="item" :value="item">
            {{ item }}
          </option>
        </select>

        <label>Assigned Branch</label>
        <select v-model="branch">
          <option>Head Office</option>
          <option>Branch 1</option>
          <option>Branch 2</option>
          <option>Branch 3</option>
        </select>

        <div class="form-actions">
          <button type="button" class="cancel-button" @click="showForm = false">
            Cancel
          </button>
          <button type="submit" class="add-button">Save User</button>
        </div>
      </form>
    </div>
  </section>
</template>

<style scoped>
.users-page {
  padding: 30px;
  color: #1f2937;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;
}

.eyebrow {
  color: #16866b;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

h1 { font-size: 28px; margin: 8px 0; }
.subtitle, .table-heading p { color: #718096; font-size: 13px; }

.add-button {
  background: #087f66;
  color: white;
  border: none;
  padding: 12px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-bottom: 25px;
}

.stat-card, .table-card {
  background: white;
  border: 1px solid #e8edf0;
  border-radius: 12px;
  padding: 20px;
}

.stat-card span { display: block; color: #718096; font-size: 13px; }
.stat-card strong { display: block; font-size: 28px; margin-top: 9px; }

.table-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.table-heading h2 { font-size: 18px; margin: 0 0 5px; }

.table-heading input, .user-form input, .user-form select {
  padding: 11px;
  border: 1px solid #dce3e8;
  border-radius: 7px;
  outline-color: #087f66;
}

.table-heading input { width: 260px; }

.table-scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; text-align: left; }
th { background: #f7f9fa; color: #718096; font-size: 12px; }
th, td { padding: 15px 12px; border-bottom: 1px solid #edf0f2; font-size: 13px; }
.person-name { font-weight: 700; }

.status {
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}
.status.active { background: #e5f7ef; color: #16845c; }
.status.inactive { background: #fff0ed; color: #c34c3c; }

.actions { white-space: nowrap; }
.actions button { border: none; background: none; cursor: pointer; margin-right: 9px; font-weight: 600; }
.edit-button { color: #087f66; }
.status-button { color: #c34c3c; }
.empty { text-align: center; padding: 30px; color: #718096; }

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: #17252e88;
  display: grid;
  place-items: center;
  padding: 20px;
  z-index: 1000;
}

.user-form {
  width: min(440px, 100%);
  background: white;
  padding: 28px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user-form h2 { margin: 0 0 10px; }
.user-form label { font-size: 13px; font-weight: 700; }
.form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 15px; }
.cancel-button { border: 1px solid #dce3e8; background: white; padding: 11px 16px; border-radius: 8px; cursor: pointer; }

@media (max-width: 700px) {
  .users-page { padding: 16px; }
  .page-header, .table-heading { align-items: stretch; flex-direction: column; }
  .stats { grid-template-columns: 1fr; }
  .table-heading input { width: 100%; box-sizing: border-box; }
}
</style>
