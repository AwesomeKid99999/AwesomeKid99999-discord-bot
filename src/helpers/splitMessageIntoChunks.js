function splitMessageIntoChunks(message, maxLength = 2000) {
	if (!Number.isInteger(maxLength) || maxLength < 1) {
		throw new RangeError('maxLength must be a positive integer.');
	}

	const chunks = [];
	let chunk = '';

	for (const line of String(message).split('\n')) {
		if (line.length > maxLength) {
			if (chunk) chunks.push(chunk);
			chunk = '';

			for (let offset = 0; offset < line.length; offset += maxLength) {
				chunks.push(line.slice(offset, offset + maxLength));
			}
			continue;
		}

		const candidate = chunk ? `${chunk}\n${line}` : line;
		if (candidate.length > maxLength) {
			chunks.push(chunk);
			chunk = line;
		} else {
			chunk = candidate;
		}
	}

	if (chunk) chunks.push(chunk);
	return chunks;
}

module.exports = splitMessageIntoChunks;
