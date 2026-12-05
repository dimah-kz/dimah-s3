# Product spec: shared folders

Status: **Approved** · Last updated May 1, 2026

## Problem

Teams send files to clients as email attachments. Attachments get lost, go
out of date, and cannot be taken back once sent.

## Goals

- Share a folder with one link, and keep it current as files change.
- Let the owner set an expiry, a password, and a download limit.
- Turn a link off at any time, and see when it was last opened.

## Non-goals

- Editing files in the browser.
- Accounts for visitors. A link is the only key.

## User stories

1. As an owner, I open a folder's menu, choose **Share**, and copy a link.
2. As an owner, I see every link to a folder, with its downloads and views.
3. As a visitor, I open the link, enter the password, and download a file.

## Requirements

| ID  | Requirement                                             | Priority |
| --- | ------------------------------------------------------- | -------- |
| R1  | A link points at one file or one folder                 | Must     |
| R2  | Expiry from 1 day to 30 days, or never                  | Must     |
| R3  | Optional password, at least 8 characters                | Must     |
| R4  | Optional download limit                                 | Should   |
| R5  | Note on each link, seen only by the owner               | Could    |

## Open questions

- Should a revoked link show a custom message?
- Do we need per-file download counts inside a shared folder?
