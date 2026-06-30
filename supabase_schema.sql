-- Run this entire file in Supabase SQL Editor (Dashboard → SQL Editor → New Query)

create extension if not exists vector;

create table if not exists documents (
  id uuid default gen_random_uuid() primary key,
  filename text not null,
  domain text not null,
  doc_type text,
  content_text text,
  entities jsonb,
  embedding vector(768),
  upload_date timestamp default now()
);

create table if not exists patterns (
  id uuid default gen_random_uuid() primary key,
  domain text not null,
  pattern_type text not null,
  severity text not null,
  document_ids text[] default '{}',
  occurrence_count int default 0,
  first_detected timestamp default now(),
  last_detected timestamp default now(),
  description text
);

create table if not exists chat_history (
  id uuid default gen_random_uuid() primary key,
  session_id text not null,
  role text not null,
  content text,
  documents_referenced text[] default '{}',
  timestamp timestamp default now()
);

create table if not exists compliance_mappings (
  id uuid default gen_random_uuid() primary key,
  document_id uuid references documents(id) on delete cascade,
  standard_name text,
  clause_reference text,
  status text,
  gap_description text
);

-- Indexes for performance
create index if not exists idx_documents_domain on documents(domain);
create index if not exists idx_patterns_domain on patterns(domain);
create index if not exists idx_chat_session on chat_history(session_id);
create index if not exists idx_compliance_doc on compliance_mappings(document_id);

-- Enable Row Level Security with permissive policies (hackathon scope — single tenant)
alter table documents enable row level security;
alter table patterns enable row level security;
alter table chat_history enable row level security;
alter table compliance_mappings enable row level security;

create policy "Allow all access to documents" on documents for all using (true) with check (true);
create policy "Allow all access to patterns" on patterns for all using (true) with check (true);
create policy "Allow all access to chat_history" on chat_history for all using (true) with check (true);
create policy "Allow all access to compliance_mappings" on compliance_mappings for all using (true) with check (true);
