"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult
} from "@hello-pangea/dnd";
import { CalendarDays, Plus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

type JobStatus = "APPLIED" | "INTERVIEW" | "OFFER" | "REJECTED";

type Job = {
  id: string;
  company: string;
  role: string;
  status: JobStatus;
  notes: string | null;
  appliedDate: string;
};

const columns: Array<{ id: JobStatus; title: string }> = [
  { id: "APPLIED", title: "Applied" },
  { id: "INTERVIEW", title: "Interview" },
  { id: "OFFER", title: "Offer" },
  { id: "REJECTED", title: "Rejected" }
];

const emptyForm = {
  company: "",
  role: "",
  status: "APPLIED" as JobStatus,
  notes: ""
};

export function KanbanBoard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    let isMounted = true;

    async function loadJobs() {
      try {
        const response = await fetch("/api/jobs");

        if (!response.ok) {
          throw new Error("Failed to load jobs");
        }

        const data = (await response.json()) as Job[];

        if (isMounted) {
          setJobs(data);
        }
      } catch {
        toast.error("Could not load applications");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadJobs();

    return () => {
      isMounted = false;
    };
  }, []);

  const jobsByStatus = useMemo(() => {
    return columns.reduce<Record<JobStatus, Job[]>>(
      (acc, column) => {
        acc[column.id] = jobs.filter((job) => job.status === column.id);
        return acc;
      },
      {
        APPLIED: [],
        INTERVIEW: [],
        OFFER: [],
        REJECTED: []
      }
    );
  }, [jobs]);

  async function handleDragEnd(result: DropResult) {
    const { destination, draggableId, source } = result;

    if (!destination) {
      return;
    }

    const nextStatus = destination.droppableId as JobStatus;

    if (source.droppableId === destination.droppableId) {
      return;
    }

    const previousJobs = jobs;
    setJobs((current) =>
      current.map((job) =>
        job.id === draggableId ? { ...job, status: nextStatus } : job
      )
    );

    try {
      const response = await fetch(`/api/jobs/${draggableId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });

      if (!response.ok) {
        throw new Error("Failed to update job");
      }

      toast.success("Application moved");
    } catch {
      setJobs(previousJobs);
      toast.error("Could not update status");
    }
  }

  async function handleCreateJob(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Failed to create job");
      }

      const job = (await response.json()) as Job;
      setJobs((current) => [job, ...current]);
      setForm(emptyForm);
      setIsModalOpen(false);
      toast.success("Application added");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add application");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteJob(jobId: string) {
    const previousJobs = jobs;
    setJobs((current) => current.filter((job) => job.id !== jobId));

    try {
      const response = await fetch(`/api/jobs/${jobId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Failed to delete job");
      }

      toast.success("Application deleted");
    } catch {
      setJobs(previousJobs);
      toast.error("Could not delete application");
    }
  }

  return (
    <>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">Pipeline</h2>
          <p className="mt-1 text-sm text-gray-500">
            {jobs.length} {jobs.length === 1 ? "application" : "applications"} tracked
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-gray-950 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add application
        </button>
      </div>

      {isLoading ? (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
          Loading applications...
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid gap-4 lg:grid-cols-4">
            {columns.map((column) => (
              <section
                key={column.id}
                className="min-h-[28rem] rounded-md border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                  <h3 className="text-sm font-semibold text-gray-900">{column.title}</h3>
                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                    {jobsByStatus[column.id].length}
                  </span>
                </div>
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[24rem] space-y-3 p-3 transition ${
                        snapshot.isDraggingOver ? "bg-gray-50" : "bg-white"
                      }`}
                    >
                      {jobsByStatus[column.id].map((job, index) => (
                        <Draggable draggableId={job.id} index={index} key={job.id}>
                          {(dragProvided, dragSnapshot) => (
                            <article
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              className={`rounded-md border border-gray-200 bg-white p-4 shadow-sm transition ${
                                dragSnapshot.isDragging
                                  ? "rotate-1 shadow-soft"
                                  : "hover:border-gray-300"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <h4 className="truncate text-sm font-semibold text-gray-950">
                                    {job.company}
                                  </h4>
                                  <p className="mt-1 text-sm text-gray-600">{job.role}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteJob(job.id)}
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-gray-400 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                  aria-label={`Delete ${job.company} application`}
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                              <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                                {formatDate(job.appliedDate)}
                              </div>
                              {job.notes ? (
                                <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-500">
                                  {job.notes}
                                </p>
                              ) : null}
                            </article>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {jobsByStatus[column.id].length === 0 ? (
                        <div className="rounded-md border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-400">
                          Drop applications here
                        </div>
                      ) : null}
                    </div>
                  )}
                </Droppable>
              </section>
            ))}
          </div>
        </DragDropContext>
      )}

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/30 px-4 py-6">
          <div className="w-full max-w-lg rounded-md bg-white shadow-soft">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-base font-semibold text-gray-950">Add application</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleCreateJob} className="space-y-4 px-5 py-5">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Company</span>
                <input
                  value={form.company}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, company: event.target.value }))
                  }
                  required
                  className="mt-1 h-11 w-full rounded-md border border-gray-200 px-3 text-sm outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Role</span>
                <input
                  value={form.role}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, role: event.target.value }))
                  }
                  required
                  className="mt-1 h-11 w-full rounded-md border border-gray-200 px-3 text-sm outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Status</span>
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value as JobStatus
                    }))
                  }
                  className="mt-1 h-11 w-full rounded-md border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
                >
                  {columns.map((column) => (
                    <option value={column.id} key={column.id}>
                      {column.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Notes</span>
                <textarea
                  value={form.notes}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, notes: event.target.value }))
                  }
                  rows={4}
                  className="mt-1 w-full resize-none rounded-md border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
                />
              </label>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-md border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition hover:border-gray-300 hover:text-gray-950 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex h-10 items-center justify-center rounded-md bg-gray-950 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {isSaving ? "Adding..." : "Add application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}
