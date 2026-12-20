const assert = require('node:assert/strict');
const test = require('node:test');
const {
	hasPermissions,
	hasAnyRole,
	hasRoleOrPermission,
} = require('../src/helpers/permissions');

test('checks one or more permissions with Discord defaults intact', () => {
	const calls = [];
	const permissionSet = {
		has: (...args) => {
			calls.push(args);
			return true;
		},
	};

	assert.equal(hasPermissions(permissionSet, 'ManageGuild'), true);
	assert.equal(hasPermissions(permissionSet, ['ViewChannel', 'SendMessages'], true), true);
	assert.deepEqual(calls, [
		['ManageGuild'],
		[['ViewChannel', 'SendMessages'], true],
	]);
});

test('denies access when a permission set is unavailable', () => {
	assert.equal(hasPermissions(undefined, 'ManageGuild'), undefined);
});

test('checks staff role membership and role-or-permission access', () => {
	const staffMember = {
		roles: { cache: [{ id: 'staff-role' }] },
		permissions: { has: () => false },
	};
	const manager = {
		roles: { cache: [] },
		permissions: { has: permission => permission === 'ManageGuild' },
	};

	assert.equal(hasAnyRole(staffMember, ['staff-role']), true);
	assert.equal(hasRoleOrPermission(staffMember, ['staff-role'], 'ManageGuild'), true);
	assert.equal(hasRoleOrPermission(manager, ['staff-role'], 'ManageGuild'), true);
	assert.equal(hasRoleOrPermission(manager, ['staff-role'], 'ManageRoles'), false);
});
