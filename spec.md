# Ganesh Supplier

## Current State
Full-featured admin portal (Version 17) with customers, products, invoices, payments, statements, admin settings, and backup/restore.

## Requested Changes (Diff)

### Add
- Nothing new

### Modify
- Backend `postupgrade` hook: stop clearing stable vars after upgrade. Currently all stable vars are wiped in `postupgrade`, which means if the canister is restarted (not upgraded), all data is lost permanently. Remove the clearing so stable vars always hold the last persisted state.

### Remove
- The lines in `postupgrade` that clear all stable vars

## Implementation Plan
1. Remove all stable var clearing from `postupgrade` in `src/backend/main.mo`
2. Deploy
