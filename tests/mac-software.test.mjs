import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MAC_SOFTWARE_LIST,
  SOFTWARE_CATEGORIES,
} from '../src/tools/utils/lib/mac-software.ts';
import {
  homeTools,
  toolByPath,
} from '../src/features/tool-registry/registry.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');

test('mac software recommendations catalog has unique ids, valid urls and existing icons', () => {
  assert.equal(MAC_SOFTWARE_LIST.length, 37);
  assert.equal(
    new Set(MAC_SOFTWARE_LIST.map((item) => item.id)).size,
    MAC_SOFTWARE_LIST.length,
  );

  const categoryIds = new Set(
    SOFTWARE_CATEGORIES.map((category) => category.id),
  );
  for (const item of MAC_SOFTWARE_LIST) {
    assert(item.name.trim().length > 0, `empty name for ${item.id}`);
    assert(
      item.description.trim().length > 0,
      `empty description for ${item.id}`,
    );
    assert(
      categoryIds.has(item.category),
      `invalid category ${item.category} for ${item.id}`,
    );
    assert.match(
      item.url,
      /^https:\/\//,
      `invalid url for ${item.id}: ${item.url}`,
    );
    if (item.isPaid !== undefined) {
      assert.equal(
        typeof item.isPaid,
        'boolean',
        `invalid isPaid for ${item.id}`,
      );
    }
    assert(
      item.icon.startsWith('/software-icons/'),
      `unexpected icon path for ${item.id}: ${item.icon}`,
    );

    const iconFile = path.join(publicDir, item.icon.slice(1));
    assert(fs.existsSync(iconFile), `missing icon file: ${iconFile}`);
    assert(fs.statSync(iconFile).size > 0, `empty icon file: ${iconFile}`);
  }
});

test('software types reflect the recommended interface and role', () => {
  const byId = new Map(MAC_SOFTWARE_LIST.map((item) => [item.id, item]));
  assert.equal(byId.get('starship')?.kind, 'Shell 提示符');
  assert.equal(byId.get('wezterm')?.kind, '桌面应用');
  for (const id of ['lark-cli', 'claude-code', 'mole', 'sdkman', 'nvm']) {
    assert.equal(byId.get(id)?.kind, 'CLI 工具', id);
  }
  assert.equal(byId.get('mole')?.url, 'https://github.com/tw93/Mole');
});

test('mac software recommendations page is registered in navigation and home tools', () => {
  const registered = toolByPath.get('/mac-software');
  assert(registered);
  assert.equal(registered.name, 'Mac 软件推荐');
  assert(homeTools.some((tool) => tool.path === '/mac-software'));
});
