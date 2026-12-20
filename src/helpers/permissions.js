function hasPermissions(permissionSet, requiredPermissions, checkAdminOverride) {
	if (checkAdminOverride === undefined) {
		return permissionSet?.has(requiredPermissions);
	}

	return permissionSet?.has(requiredPermissions, checkAdminOverride);
}

function hasAnyRole(member, roleIds) {
	return member.roles.cache.some(role => roleIds.includes(role.id));
}

function hasRoleOrPermission(member, roleIds, requiredPermissions) {
	return hasAnyRole(member, roleIds) || hasPermissions(member.permissions, requiredPermissions);
}

module.exports = {
	hasPermissions,
	hasAnyRole,
	hasRoleOrPermission,
};
