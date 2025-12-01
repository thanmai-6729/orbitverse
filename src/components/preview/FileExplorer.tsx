import { useSandpack } from '@codesandbox/sandpack-react';
import { FileText, Folder, FolderOpen, ChevronRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface FileNode {
    name: string;
    path: string;
    type: 'file' | 'folder';
    children?: FileNode[];
}

export default function FileExplorer() {
    const { sandpack } = useSandpack();
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['/src']));

    // Build file tree from sandpack files
    const buildFileTree = (): FileNode[] => {
        const files = Object.keys(sandpack.files);
        const root: FileNode[] = [];
        const folderMap = new Map<string, FileNode>();

        files.forEach(filePath => {
            const parts = filePath.split('/').filter(Boolean);
            let currentPath = '';

            parts.forEach((part, index) => {
                const previousPath = currentPath;
                currentPath = currentPath ? `${currentPath}/${part}` : `/${part}`;

                if (index === parts.length - 1) {
                    // It's a file
                    const fileNode: FileNode = {
                        name: part,
                        path: filePath,
                        type: 'file'
                    };

                    if (previousPath) {
                        const parentFolder = folderMap.get(previousPath);
                        if (parentFolder && parentFolder.children) {
                            parentFolder.children.push(fileNode);
                        }
                    } else {
                        root.push(fileNode);
                    }
                } else {
                    // It's a folder
                    if (!folderMap.has(currentPath)) {
                        const folderNode: FileNode = {
                            name: part,
                            path: currentPath,
                            type: 'folder',
                            children: []
                        };
                        folderMap.set(currentPath, folderNode);

                        if (previousPath) {
                            const parentFolder = folderMap.get(previousPath);
                            if (parentFolder && parentFolder.children) {
                                parentFolder.children.push(folderNode);
                            }
                        } else {
                            root.push(folderNode);
                        }
                    }
                }
            });
        });

        return root;
    };

    const toggleFolder = (path: string) => {
        setExpandedFolders(prev => {
            const next = new Set(prev);
            if (next.has(path)) {
                next.delete(path);
            } else {
                next.add(path);
            }
            return next;
        });
    };

    const handleFileClick = (path: string) => {
        sandpack.openFile(path);
    };

    const renderNode = (node: FileNode, depth: number = 0): JSX.Element => {
        const isExpanded = expandedFolders.has(node.path);
        const isActive = sandpack.activeFile === node.path;

        if (node.type === 'folder') {
            return (
                <div key={node.path}>
                    <button
                        onClick={() => toggleFolder(node.path)}
                        className="w-full flex items-center gap-1 px-2 py-1 hover:bg-slate-800 text-slate-300 text-sm transition-colors"
                        style={{ paddingLeft: `${depth * 12 + 8}px` }}
                    >
                        {isExpanded ? (
                            <ChevronDown className="w-3 h-3 text-slate-500" />
                        ) : (
                            <ChevronRight className="w-3 h-3 text-slate-500" />
                        )}
                        {isExpanded ? (
                            <FolderOpen className="w-4 h-4 text-blue-400" />
                        ) : (
                            <Folder className="w-4 h-4 text-blue-400" />
                        )}
                        <span>{node.name}</span>
                    </button>
                    {isExpanded && node.children && (
                        <div>
                            {node.children.map(child => renderNode(child, depth + 1))}
                        </div>
                    )}
                </div>
            );
        }

        return (
            <button
                key={node.path}
                onClick={() => handleFileClick(node.path)}
                className={`w-full flex items-center gap-1 px-2 py-1 text-sm transition-colors ${isActive
                    ? 'bg-blue-500/20 text-blue-300 border-l-2 border-blue-500'
                    : 'hover:bg-slate-800 text-slate-300'
                    }`}
                style={{ paddingLeft: `${depth * 12 + 24}px` }}
            >
                <FileText className="w-4 h-4 text-slate-400" />
                <span className="truncate">{node.name}</span>
            </button>
        );
    };

    const fileTree = buildFileTree();

    return (
        <div className="h-full flex flex-col bg-slate-900">
            <div className="px-3 py-2 border-b border-slate-800 bg-slate-800/50">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Files</h3>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-hidden">
                {fileTree.map(node => renderNode(node))}
            </div>
        </div>
    );
}
