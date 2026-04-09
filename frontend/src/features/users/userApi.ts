import axios from 'axios'

export interface User {
  id: number
  name: string
  email: string
  createdAt: string
}

const base = '/api/users'

export const getUsers = () =>
  axios.get<User[]>(base).then(r => r.data)

export const getUser = (id: number) =>
  axios.get<User>(`${base}/${id}`).then(r => r.data)

export const createUser = (data: Omit<User, 'id' | 'createdAt'>) =>
  axios.post<User>(base, data).then(r => r.data)

export const updateUser = (id: number, data: Omit<User, 'id' | 'createdAt'>) =>
  axios.put(`${base}/${id}`, data)

export const deleteUser = (id: number) =>
  axios.delete(`${base}/${id}`)
