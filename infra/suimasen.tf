locals {
  suimasen_environments = {
    dev       = {}
    dev-edge  = {}
    prod      = {}
    prod-edge = {}
    prod-cmd  = {}
    prod-cmdb2c = {}
  }
}

resource "vercel_project" "suimasen" {
  for_each  = local.suimasen_environments
  name      = "suimasen-${each.key}"
  framework = "nextjs"

  git_repository = {
    type = "github"
    repo = "dmi3y/nihongo-gato"
  }

  root_directory = "apps/suimasen"
}
