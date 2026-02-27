import { useState, useEffect } from 'react';

export const api = {
  getDashboard: () => fetch('/api/dashboard').then(res => res.json()),
  getIdeas: () => fetch('/api/ideas').then(res => res.json()),
  getIdea: (id: string) => fetch(`/api/ideas/${id}`).then(res => res.json()),
  createIdea: (data: any) => fetch('/api/ideas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  addThought: (ideaId: string, data: any) => fetch(`/api/ideas/${ideaId}/thoughts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  addAction: (ideaId: string, data: any) => fetch(`/api/ideas/${ideaId}/actions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  updateAction: (actionId: number, status: string) => fetch(`/api/actions/${actionId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  }).then(res => res.json()),
  login: (credentials: any) => fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  }).then(res => res.json()),
  getUsers: () => fetch('/api/users').then(res => res.json()),
  createUser: (data: any) => fetch('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  getActivityLogs: () => fetch('/api/activity-logs').then(res => res.json()),
  getPendingTasks: () => fetch('/api/tasks/pending').then(res => res.json()),
  uploadIdeaDocument: (ideaId: string, data: any) => fetch(`/api/ideas/${ideaId}/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  getIdeaDocuments: (ideaId: string) => fetch(`/api/ideas/${ideaId}/documents`).then(res => res.json()),
  getShipments: () => fetch('/api/shipments').then(res => res.json()),
  createShipment: (data: any) => fetch('/api/shipments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),
  getPartners: () => fetch('/api/partners').then(res => res.json()),
};
