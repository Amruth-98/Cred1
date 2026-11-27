import React, { useMemo, useState } from 'react';
import { Building2, Edit3, FolderKanban, Plus } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { FormInput } from '../../components/FormInput';
import { Modal } from '../../components/Modal';
import { SearchBar } from '../../components/SearchBar';
import { useCredSure } from '../../services/credSureStore';
import { normalizeText } from '../../services/verificationEngine';
import type { AcademicRecord, Institution } from '../../types/credsure';

export function AdminInstitutionsPage() {
  const { institutions, records, addInstitution, updateInstitution } =
    useCredSure();

  const [search, setSearch] = useState('');
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingInst, setEditingInst] = useState<Institution | null>(null);
  const [viewingRecordsInst, setViewingRecordsInst] =
    useState<Institution | null>(null);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [location, setLocation] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [accreditationStatus, setAccreditationStatus] =
    useState<Institution['accreditationStatus']>('Accredited');
  const [formError, setFormError] = useState('');

  const filteredInstitutions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return institutions;
    return institutions.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.code.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q)
    );
  }, [institutions, search]);

  const recordCountFor = (instName: string) =>
    records.filter(
      (r) => normalizeText(r.institutionName) === normalizeText(instName)
    ).length;

  const associatedRecords = useMemo(() => {
    if (!viewingRecordsInst) return [];
    return records.filter(
      (r) =>
        normalizeText(r.institutionName) ===
        normalizeText(viewingRecordsInst.name)
    );
  }, [viewingRecordsInst, records]);

  const openAdd = () => {
    setEditingInst(null);
    setName('');
    setCode('');
    setLocation('');
    setContactEmail('');
    setAccreditationStatus('Accredited');
    setFormError('');
    setModalMode('add');
  };

  const openEdit = (inst: Institution) => {
    setEditingInst(inst);
    setName(inst.name);
    setCode(inst.code);
    setLocation(inst.location);
    setContactEmail(inst.contactEmail);
    setAccreditationStatus(inst.accreditationStatus);
    setFormError('');
    setModalMode('edit');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim() || !code.trim() || !location.trim() || !contactEmail.trim()) {
      setFormError('All institution fields are required.');
      return;
    }

    if (modalMode === 'add') {
      addInstitution({
        name,
        code,
        location,
        contactEmail,
        accreditationStatus,
      });
    } else if (modalMode === 'edit' && editingInst) {
      updateInstitution(editingInst.id, {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        location: location.trim(),
        contactEmail: contactEmail.trim().toLowerCase(),
        accreditationStatus,
      });
    }
    setModalMode(null);
  };

  const columns: DataTableColumn<Institution>[] = [
    {
      key: 'name',
      header: 'Institution Name',
      render: (inst) => (
        <div className="flex items-center gap-2.5">
          <Building2 className="h-4 w-4 text-[#D4A84B] shrink-0" aria-hidden="true" />
          <div>
            <div className="font-medium text-white">{inst.name}</div>
            <div className="font-mono-id text-[11px] text-[#A9B4D6]">
              {inst.code}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (inst) => <span className="text-[#C7D0EA]">{inst.location}</span>,
    },
    {
      key: 'email',
      header: 'Contact Email',
      render: (inst) => (
        <span className="font-mono-id text-[12px] text-[#A9B4D6]">
          {inst.contactEmail}
        </span>
      ),
    },
    {
      key: 'records',
      header: 'Stored Records',
      align: 'right',
      render: (inst) => (
        <span className="font-sora font-semibold text-[#67E8F9] tabular-nums">
          {recordCountFor(inst.name)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Accreditation',
      render: (inst) => (
        <span
          className={`inline-flex rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
            inst.accreditationStatus === 'Accredited'
              ? 'border-[#34D399]/30 bg-[#34D399]/12 text-[#34D399]'
              : inst.accreditationStatus === 'Pending Review'
                ? 'border-[#F59E0B]/30 bg-[#F59E0B]/12 text-[#F59E0B]'
                : 'border-[#F43F5E]/30 bg-[#F43F5E]/12 text-[#F43F5E]'
          }`}
        >
          {inst.accreditationStatus}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (inst) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewingRecordsInst(inst)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#26336B] bg-[#0B1433] px-2.5 py-1.5 text-[12px] font-medium text-[#C7D0EA] hover:bg-[#1B2552] hover:text-white whitespace-nowrap"
          >
            <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Records</span>
          </button>
          <button
            type="button"
            onClick={() => openEdit(inst)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#26336B] bg-[#0B1433] px-2.5 py-1.5 text-[12px] font-medium text-[#D4A84B] hover:bg-[#1B2552] whitespace-nowrap"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
        </div>
      ),
    },
  ];

  const recordColumns: DataTableColumn<AcademicRecord>[] = [
    {
      key: 'studentName',
      header: 'Student Name',
      render: (r) => (
        <span className="font-medium text-white whitespace-nowrap">
          {r.studentName}
        </span>
      ),
    },
    {
      key: 'studentId',
      header: 'Student ID',
      render: (r) => (
        <span className="font-mono-id text-[12px] text-[#C7D0EA] whitespace-nowrap">
          {r.studentId}
        </span>
      ),
    },
    {
      key: 'course',
      header: 'Course',
      render: (r) => <span>{r.course}</span>,
    },
    {
      key: 'year',
      header: 'Year',
      render: (r) => <span className="tabular-nums">{r.graduationYear}</span>,
    },
    {
      key: 'cert',
      header: 'Certificate No.',
      render: (r) => (
        <span className="font-mono-id text-[12px] whitespace-nowrap">
          {r.certificateNumber}
        </span>
      ),
    },
    {
      key: 'ucid',
      header: 'Unique Certificate ID',
      render: (r) => (
        <span className="font-mono-id text-[12px] text-[#D4A84B] whitespace-nowrap">
          {r.ucid}
        </span>
      ),
    },
    {
      key: 'facultyReference',
      header: 'Faculty Reference',
      render: (r) => (
        <span className="text-[12px] text-[#A9B4D6] whitespace-nowrap">
          {r.facultyReference.replace(/\s*\(Demo Assignment\)\s*/i, '')}
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Institutions"
      headerRight={
        <div className="flex items-center gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search institutions..."
            ariaLabel="Search institutions"
            className="w-52 sm:w-64"
          />
          <button
            type="button"
            onClick={openAdd}
            className="btn-primary-gradient inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-[13px] font-medium text-white whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Institution</span>
          </button>
        </div>
      }
    >
      <div className="rounded-[14px] border border-[#26336B] bg-[#111A3D] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-sora text-[16px] font-medium text-white">
              Registered Educational Institutions
            </h2>
            <p className="text-[12px] text-[#A9B4D6]">
              Manage institutional registry entries and inspect stored academic records
            </p>
          </div>
          <span className="font-mono-id text-[12px] text-[#A9B4D6] tabular-nums">
            {filteredInstitutions.length} institutions
          </span>
        </div>

        <DataTable
          columns={columns}
          data={filteredInstitutions}
          rowKey={(i) => i.id}
        />
      </div>

      {/* Add/Edit Institution Modal */}
      <Modal
        isOpen={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === 'add' ? 'Register Institution' : 'Edit Institution'}
        subtitle="Changes are logged automatically in the system audit trail"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <FormInput
            label="Institution Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Veltech University"
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              label="Institution Code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. VTU-DEMO"
              required
            />
            <FormInput
              label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Chennai, Tamil Nadu (Demo)"
              required
            />
          </div>
          <FormInput
            label="Registrar Contact Email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="e.g. registrar@university.demo"
            required
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="inst-status"
              className="text-[12px] font-medium text-[#C7D0EA]"
            >
              Accreditation Status
            </label>
            <select
              id="inst-status"
              value={accreditationStatus}
              onChange={(e) =>
                setAccreditationStatus(
                  e.target.value as Institution['accreditationStatus']
                )
              }
              className="w-full rounded-[10px] border border-[#26336B] bg-[#0B1433] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#D4A84B]"
            >
              <option value="Accredited">Accredited</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {formError ? (
            <p className="text-[12px] text-[#F43F5E]">{formError}</p>
          ) : null}

          <div className="mt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="rounded-[10px] border border-[#26336B] bg-[#0B1433] px-4 py-2 text-[13px] font-medium text-[#C7D0EA] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary-gradient rounded-[10px] px-4 py-2 text-[13px] font-medium text-white"
            >
              {modalMode === 'add' ? 'Register Institution' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Associated Academic Records Modal */}
      <Modal
        isOpen={viewingRecordsInst !== null}
        onClose={() => setViewingRecordsInst(null)}
        title={
          viewingRecordsInst
            ? `Academic Records — ${viewingRecordsInst.name}`
            : 'Academic Records'
        }
        subtitle="Authenticated records issued by this institution"
        maxWidthClass="max-w-4xl"
      >
        <DataTable
          columns={recordColumns}
          data={associatedRecords}
          rowKey={(r) => r.id}
          emptyTitle="No records stored yet"
          emptyMessage="This institution does not have any academic records in the registry yet."
        />
      </Modal>
    </DashboardLayout>
  );
}
