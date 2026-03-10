import { Tree, formatFiles } from '@nx/devkit';

interface AppVercelSchema {
  name: string;
  repo: string;
  environments: string;
  teamId?: string;
}

const INFRA_DIR = 'infra';

const TERRAFORM_VERSION = '1.12.1';

const MAIN_TF = `terraform {
  required_version = "~> ${TERRAFORM_VERSION}"

  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 2.0"
    }
  }
}
`;

const GITIGNORE = `# Terraform
.terraform/
*.tfstate
*.tfstate.backup
*.tfstate.*.backup
.terraform.lock.hcl
crash.log
crash.*.log
override.tf
override.tf.json
*_override.tf
*_override.tf.json
*.tfvars
*.tfvars.json
`;

function buildProjectTf(schema: AppVercelSchema, envs: string[]): string {
  const teamLine = schema.teamId ? `\n  team_id = "${schema.teamId}"` : '';
  const envsMap = envs.map((e) => `    ${e} = {}`).join('\n');

  return `locals {
  ${schema.name}_environments = {
${envsMap}
  }
}

resource "vercel_project" "${schema.name}" {
  for_each  = local.${schema.name}_environments
  name      = "${schema.name}-\${each.key}"
  framework = "nextjs"${teamLine}

  git_repository = {
    type = "github"
    repo = "${schema.repo}"
  }

  root_directory = "apps/${schema.name}"
}
`;
}

function writeIfMissing(tree: Tree, filePath: string, content: string) {
  if (tree.exists(filePath)) {
    console.log(`⏭ ${filePath} already exists, skipping.`);
    return false;
  }
  tree.write(filePath, content);
  console.log(`✅ Created ${filePath}`);
  return true;
}

export default async function appVercelGenerator(
  tree: Tree,
  schema: AppVercelSchema
) {
  const appRoot = `apps/${schema.name}`;

  if (!tree.exists(appRoot)) {
    throw new Error(
      `App "${schema.name}" not found at ${appRoot}. Make sure the app exists before running this generator.`
    );
  }

  const envs = schema.environments
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);

  if (envs.length === 0) {
    throw new Error(
      'No environments provided. Pass --environments=dev,prod,...'
    );
  }

  // 1. Create infra/ directory scaffolding
  writeIfMissing(tree, `${INFRA_DIR}/main.tf`, MAIN_TF);
  writeIfMissing(tree, `${INFRA_DIR}/.gitignore`, GITIGNORE);
  writeIfMissing(tree, `${INFRA_DIR}/.terraform-version`, TERRAFORM_VERSION + '\n');

  // 2. Create per-app Terraform project file with for_each environments
  const projectTfPath = `${INFRA_DIR}/${schema.name}.tf`;
  if (tree.exists(projectTfPath)) {
    const existing = tree.read(projectTfPath, 'utf-8')!;
    if (existing.includes(`vercel_project" "${schema.name}"`)) {
      console.log(
        `⏭ ${projectTfPath} already has a vercel_project for "${schema.name}", skipping.`
      );
    } else {
      console.log(
        `⚠️ ${projectTfPath} exists but doesn't contain expected resource. Review manually.`
      );
    }
  } else {
    tree.write(projectTfPath, buildProjectTf(schema, envs));
    console.log(`✅ Created ${projectTfPath}`);
  }

  await formatFiles(tree);
}
