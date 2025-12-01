
export interface GitHubFile {
    path: string;
    content: string;
}

export async function createGitHubRepository(token: string, name: string, description: string, isPrivate: boolean) {
    const response = await fetch('https://api.github.com/user/repos', {
        method: 'POST',
        headers: {
            'Authorization': `token ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/vnd.github.v3+json',
        },
        body: JSON.stringify({
            name,
            description,
            private: isPrivate,
            auto_init: true, // Initialize with README so we have a base to commit to
        }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create repository');
    }

    return response.json();
}

export async function pushFilesToGitHub(token: string, owner: string, repo: string, files: GitHubFile[], message: string) {
    const headers = {
        'Authorization': `token ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.github.v3+json',
    };

    // 1. Get the latest commit SHA
    const refResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/ref/heads/main`, { headers });
    if (!refResponse.ok) throw new Error('Failed to get HEAD ref');
    const refData = await refResponse.json();
    const latestCommitSha = refData.object.sha;

    // 2. Get the tree for the latest commit
    const commitResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/commits/${latestCommitSha}`, { headers });
    if (!commitResponse.ok) throw new Error('Failed to get latest commit');
    const commitData = await commitResponse.json();
    const baseTreeSha = commitData.tree.sha;

    // 3. Create blobs for each file
    const treeItems = [];
    for (const file of files) {
        const blobResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/blobs`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                content: file.content,
                encoding: 'utf-8',
            }),
        });

        if (!blobResponse.ok) {
            console.warn(`Failed to create blob for ${file.path}`);
            continue;
        }

        const blobData = await blobResponse.json();
        treeItems.push({
            path: file.path.startsWith('/') ? file.path.slice(1) : file.path,
            mode: '100644', // standard file
            type: 'blob',
            sha: blobData.sha,
        });
    }

    // 4. Create a new tree
    const treeResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            base_tree: baseTreeSha,
            tree: treeItems,
        }),
    });
    if (!treeResponse.ok) throw new Error('Failed to create tree');
    const treeData = await treeResponse.json();
    const newTreeSha = treeData.sha;

    // 5. Create a new commit
    const newCommitResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/commits`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            message,
            tree: newTreeSha,
            parents: [latestCommitSha],
        }),
    });
    if (!newCommitResponse.ok) throw new Error('Failed to create commit');
    const newCommitData = await newCommitResponse.json();
    const newCommitSha = newCommitData.sha;

    // 6. Update the reference
    const updateRefResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs/heads/main`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
            sha: newCommitSha,
        }),
    });
    if (!updateRefResponse.ok) throw new Error('Failed to update ref');

    return newCommitData;
}
