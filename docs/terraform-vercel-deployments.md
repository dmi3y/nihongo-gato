# Vercel deployments

```sh
  pnpm nx g @nihongo-gato/workspace-plugin:app-vercel --name=demo --repo=owner/nihongo-gato --environments=dev-edge,prod-edge
```

This creates `infra/main.tf` (shared provider config), `infra/<name>.tf` (Vercel project resources using `for_each` over environments), and `infra/.gitignore`. Each environment creates a separate Vercel project named `<env>-<name>` (e.g. `dev-edge`, `prod-edge`). All steps are idempotent. Deployments are handled by the Vercel GitHub integration, not Terraform.

To apply:

```sh
cd infra && terraform init && terraform plan -out=tfplan
# Review the plan, then apply
terraform apply tfplan
```

Requires `VERCEL_API_TOKEN` env var. Pass `--teamId=<id>` for team deployments.

To apply only a single environment:

```sh
terraform apply -target='vercel_project.demo["dev"]'
```

## Terraform version

Terraform is pinned to `~> 1.12.1` in `infra/main.tf` (`required_version`). This allows patch updates (1.12.x) but blocks minor/major bumps.

The `infra/.terraform-version` file is also generated so version managers auto-switch to the correct version. Install one of:

- [tfenv](https://github.com/tfutils/tfenv) — `brew install tfenv && tfenv install`
- [tfswitch](https://tfswitch.warrensbox.com/) — `brew install warrensbox/tap/tfswitch && tfswitch`

Both read `.terraform-version` and install/activate the pinned version automatically.
