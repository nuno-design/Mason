import { type DemoApp } from "./apps"

export type Environment = {
  name: string
  status: "active" | "inactive"
  region: string
  url: string
}

export type TeamMember = {
  name: string
  email: string
  role: "owner" | "admin" | "developer" | "viewer"
  lastActive: string
}

export type ProjectSetting = {
  label: string
  value: string
}

export const teamMembers: TeamMember[] = [
  { name: "Demo user", email: "demo@mason.dev", role: "owner", lastActive: "Now" },
]

export function getEnvironments(appId: string): Environment[] {
  return [
    { name: "Production", status: "inactive", region: "us-east-1", url: `${appId}.mason.dev` },
    { name: "Staging", status: "inactive", region: "us-east-1", url: `${appId}-staging.mason.dev` },
    { name: "Sandbox", status: "active", region: "us-east-1", url: `${appId}.sandbox.mason.dev` },
  ]
}

export function getGeneralSettings(app: DemoApp): ProjectSetting[] {
  return [
    { label: "Project name", value: app.name },
    { label: "Project ID", value: `proj_${app.id}_01JHG2X` },
    { label: "Region", value: "us-east-1" },
    { label: "Cloud provider", value: "AWS" },
    { label: "Created", value: "Just now" },
    { label: "Plan", value: "Sandbox (free)" },
  ]
}

export const cloudConfig: ProjectSetting[] = [
  { label: "AWS account", value: "Mason sandbox (us-east-1)" },
  { label: "IAM role", value: "mason-sandbox-role" },
  { label: "State backend", value: "Mason-managed S3" },
  { label: "Terraform version", value: "1.7.4" },
]
