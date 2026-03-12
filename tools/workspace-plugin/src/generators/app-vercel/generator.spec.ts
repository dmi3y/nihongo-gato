import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { Tree } from '@nx/devkit';
import appVercelGenerator from './generator';

function scaffoldApp(tree: Tree, name: string) {
  tree.write(`apps/${name}/project.json`, JSON.stringify({ name }));
}

const baseSchema = {
  name: 'demo',
  repo: 'owner/nihongo-gato',
  environments: 'dev-edge,prod-edge',
};

describe('app-vercel generator', () => {
  let tree: Tree;

  beforeEach(() => {
    tree = createTreeWithEmptyWorkspace();
  });

  it('should throw if app does not exist', async () => {
    await expect(appVercelGenerator(tree, baseSchema)).rejects.toThrow(
      'App "demo" not found'
    );
  });

  it('should throw if no environments provided', async () => {
    scaffoldApp(tree, 'demo');
    await expect(
      appVercelGenerator(tree, { ...baseSchema, environments: '' })
    ).rejects.toThrow('No environments provided');
  });

  it('should throw if environments are only whitespace/commas', async () => {
    scaffoldApp(tree, 'demo');
    await expect(
      appVercelGenerator(tree, { ...baseSchema, environments: ' , , ' })
    ).rejects.toThrow('No environments provided');
  });

  it('should create infra/main.tf', async () => {
    scaffoldApp(tree, 'demo');
    await appVercelGenerator(tree, baseSchema);

    const content = tree.read('infra/main.tf', 'utf-8');
    expect(content).toContain('terraform');
    expect(content).toContain('vercel/vercel');
  });

  it('should create infra/.gitignore', async () => {
    scaffoldApp(tree, 'demo');
    await appVercelGenerator(tree, baseSchema);

    const content = tree.read('infra/.gitignore', 'utf-8');
    expect(content).toContain('.terraform/');
    expect(content).toContain('*.tfstate');
  });

  it('should create infra/.terraform-version', async () => {
    scaffoldApp(tree, 'demo');
    await appVercelGenerator(tree, baseSchema);

    const content = tree.read('infra/.terraform-version', 'utf-8');
    expect(content).toContain('1.12.1');
  });

  it('should create per-app .tf file with environments', async () => {
    scaffoldApp(tree, 'demo');
    await appVercelGenerator(tree, baseSchema);

    const content = tree.read('infra/demo.tf', 'utf-8');
    expect(content).toContain('demo_environments');
    expect(content).toContain('dev-edge');
    expect(content).toContain('prod-edge');
    expect(content).toContain('vercel_project');
    expect(content).toContain('owner/nihongo-gato');
    expect(content).toContain('root_directory = "apps/demo"');
  });

  it('should include team_id when provided', async () => {
    scaffoldApp(tree, 'demo');
    await appVercelGenerator(tree, {
      ...baseSchema,
      teamId: 'team_abc123',
    });

    const content = tree.read('infra/demo.tf', 'utf-8');
    expect(content).toContain('team_abc123');
  });

  it('should not include team_id when not provided', async () => {
    scaffoldApp(tree, 'demo');
    await appVercelGenerator(tree, baseSchema);

    const content = tree.read('infra/demo.tf', 'utf-8');
    expect(content).not.toContain('team_id');
  });

  it('should handle single environment', async () => {
    scaffoldApp(tree, 'demo');
    await appVercelGenerator(tree, {
      ...baseSchema,
      environments: 'production',
    });

    const content = tree.read('infra/demo.tf', 'utf-8');
    expect(content).toContain('production');
  });

  it('should trim whitespace from environment names', async () => {
    scaffoldApp(tree, 'demo');
    await appVercelGenerator(tree, {
      ...baseSchema,
      environments: ' dev , prod ',
    });

    const content = tree.read('infra/demo.tf', 'utf-8');
    expect(content).toContain('dev = {}');
    expect(content).toContain('prod = {}');
  });

  describe('idempotency', () => {
    it('should skip existing infra scaffolding files', async () => {
      scaffoldApp(tree, 'demo');
      await appVercelGenerator(tree, baseSchema);

      const mainTfBefore = tree.read('infra/main.tf', 'utf-8');

      await appVercelGenerator(tree, baseSchema);

      expect(tree.read('infra/main.tf', 'utf-8')).toBe(mainTfBefore);
    });

    it('should skip existing per-app .tf file', async () => {
      scaffoldApp(tree, 'demo');
      await appVercelGenerator(tree, baseSchema);

      const tfBefore = tree.read('infra/demo.tf', 'utf-8');

      await appVercelGenerator(tree, baseSchema);

      expect(tree.read('infra/demo.tf', 'utf-8')).toBe(tfBefore);
    });
  });

  it('should support multiple apps sharing infra/', async () => {
    scaffoldApp(tree, 'app1');
    scaffoldApp(tree, 'app2');

    await appVercelGenerator(tree, {
      ...baseSchema,
      name: 'app1',
      environments: 'dev',
    });
    await appVercelGenerator(tree, {
      ...baseSchema,
      name: 'app2',
      environments: 'staging,prod',
    });

    expect(tree.exists('infra/app1.tf')).toBe(true);
    expect(tree.exists('infra/app2.tf')).toBe(true);

    const app2Tf = tree.read('infra/app2.tf', 'utf-8');
    expect(app2Tf).toContain('app2_environments');
    expect(app2Tf).toContain('staging');
    expect(app2Tf).toContain('prod');
  });
});
