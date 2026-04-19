export type Resource = {
  id: string
  name: string
  type: string
  category: "primary" | "secondary"
  icon: string
  monthlyCost: number
  spec: string
  position: { x: number; y: number }
  connections: string[]
}

export type DemoApp = {
  id: string
  name: string
  description: string
  complexity: "simple" | "medium" | "complex"
  resources: Resource[]
  autoConfigs: string[]
  monthlyCost: number
}

export const demoApps: DemoApp[] = [
  {
    id: "todo",
    name: "To-Do App",
    description: "A simple task manager with persistent storage",
    complexity: "simple",
    monthlyCost: 67,
    autoConfigs: [
      "VPC with public and private subnets",
      "Security groups with least-privilege rules",
      "Automated daily database backups",
      "TLS termination at load balancer",
      "Container health checks enabled",
    ],
    resources: [
      {
        id: "vpc",
        name: "VPC",
        type: "AWS VPC",
        category: "secondary",
        icon: "Network",
        monthlyCost: 0,
        spec: "10.0.0.0/16",
        position: { x: 100, y: 80 },
        connections: ["alb", "ecs", "rds", "sg"],
      },
      {
        id: "alb",
        name: "Load Balancer",
        type: "Application Load Balancer",
        category: "primary",
        icon: "Globe",
        monthlyCost: 22,
        spec: "Internet-facing, HTTPS",
        position: { x: 100, y: 280 },
        connections: ["ecs"],
      },
      {
        id: "ecs",
        name: "Compute",
        type: "ECS Fargate",
        category: "primary",
        icon: "Container",
        monthlyCost: 30,
        spec: "0.5 vCPU / 1 GB",
        position: { x: 400, y: 280 },
        connections: ["rds"],
      },
      {
        id: "rds",
        name: "Database",
        type: "RDS PostgreSQL",
        category: "primary",
        icon: "Database",
        monthlyCost: 15,
        spec: "db.t4g.micro, 20 GB",
        position: { x: 700, y: 280 },
        connections: [],
      },
      {
        id: "sg",
        name: "Security Groups",
        type: "Security Groups",
        category: "secondary",
        icon: "Shield",
        monthlyCost: 0,
        spec: "3 groups, least-privilege",
        position: { x: 250, y: 480 },
        connections: [],
      },
    ],
  },
  {
    id: "blog",
    name: "Blog Platform",
    description: "Content management with image uploads and storage",
    complexity: "medium",
    monthlyCost: 93,
    autoConfigs: [
      "VPC with public and private subnets",
      "Security groups with least-privilege rules",
      "Automated daily database backups",
      "TLS termination at load balancer",
      "S3 bucket policy for media uploads",
      "Container auto-scaling policy (2–4 tasks)",
    ],
    resources: [
      {
        id: "vpc",
        name: "VPC",
        type: "AWS VPC",
        category: "secondary",
        icon: "Network",
        monthlyCost: 0,
        spec: "10.0.0.0/16",
        position: { x: 100, y: 80 },
        connections: ["alb", "ecs", "rds", "sg"],
      },
      {
        id: "alb",
        name: "Load Balancer",
        type: "Application Load Balancer",
        category: "primary",
        icon: "Globe",
        monthlyCost: 22,
        spec: "Internet-facing, HTTPS",
        position: { x: 100, y: 280 },
        connections: ["ecs"],
      },
      {
        id: "ecs",
        name: "Compute",
        type: "ECS Fargate",
        category: "primary",
        icon: "Container",
        monthlyCost: 40,
        spec: "1 vCPU / 2 GB",
        position: { x: 400, y: 280 },
        connections: ["rds", "s3"],
      },
      {
        id: "rds",
        name: "Database",
        type: "RDS PostgreSQL",
        category: "primary",
        icon: "Database",
        monthlyCost: 28,
        spec: "db.t4g.small, 50 GB",
        position: { x: 700, y: 280 },
        connections: [],
      },
      {
        id: "s3",
        name: "Media Storage",
        type: "S3 Bucket",
        category: "primary",
        icon: "HardDrive",
        monthlyCost: 3,
        spec: "Standard, versioned",
        position: { x: 400, y: 480 },
        connections: [],
      },
      {
        id: "sg",
        name: "Security Groups",
        type: "Security Groups",
        category: "secondary",
        icon: "Shield",
        monthlyCost: 0,
        spec: "4 groups, least-privilege",
        position: { x: 700, y: 480 },
        connections: [],
      },
    ],
  },
  {
    id: "chat",
    name: "Real-Time Chat",
    description: "Messaging app with WebSocket connections and caching",
    complexity: "complex",
    monthlyCost: 162,
    autoConfigs: [
      "VPC with public and private subnets",
      "NAT gateway for private subnet egress",
      "Security groups with least-privilege rules",
      "Automated daily database backups",
      "TLS termination at load balancer",
      "WebSocket sticky sessions on ALB",
      "ElastiCache replication group (1 replica)",
      "Container auto-scaling policy (2–6 tasks)",
    ],
    resources: [
      {
        id: "vpc",
        name: "VPC",
        type: "AWS VPC",
        category: "secondary",
        icon: "Network",
        monthlyCost: 0,
        spec: "10.0.0.0/16",
        position: { x: 100, y: 80 },
        connections: ["nat", "alb", "ecs", "rds", "cache", "sg"],
      },
      {
        id: "alb",
        name: "Load Balancer",
        type: "Application Load Balancer",
        category: "primary",
        icon: "Globe",
        monthlyCost: 22,
        spec: "WebSocket support, HTTPS",
        position: { x: 100, y: 280 },
        connections: ["ecs"],
      },
      {
        id: "ecs",
        name: "Compute",
        type: "ECS Fargate",
        category: "primary",
        icon: "Container",
        monthlyCost: 55,
        spec: "1 vCPU / 2 GB, 2–6 tasks",
        position: { x: 400, y: 280 },
        connections: ["rds", "cache"],
      },
      {
        id: "rds",
        name: "Database",
        type: "RDS PostgreSQL",
        category: "primary",
        icon: "Database",
        monthlyCost: 28,
        spec: "db.t4g.small, 50 GB",
        position: { x: 700, y: 200 },
        connections: [],
      },
      {
        id: "cache",
        name: "Cache",
        type: "ElastiCache Redis",
        category: "primary",
        icon: "MemoryStick",
        monthlyCost: 25,
        spec: "cache.t4g.micro, 1 replica",
        position: { x: 700, y: 360 },
        connections: [],
      },
      {
        id: "nat",
        name: "NAT Gateway",
        type: "NAT Gateway",
        category: "secondary",
        icon: "ArrowUpRight",
        monthlyCost: 32,
        spec: "Single AZ",
        position: { x: 100, y: 480 },
        connections: [],
      },
      {
        id: "sg",
        name: "Security Groups",
        type: "Security Groups",
        category: "secondary",
        icon: "Shield",
        monthlyCost: 0,
        spec: "5 groups, least-privilege",
        position: { x: 400, y: 480 },
        connections: [],
      },
    ],
  },
]

export function getAppById(id: string): DemoApp | undefined {
  return demoApps.find((app) => app.id === id)
}
