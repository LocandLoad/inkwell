// Fixed locale so every reader (and every test) sees the same format.
function formatPublishDate(iso) {
    return new Date(iso).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

export function PostCard({ post }) {
    return (
        <li className="border-b border-gray-200 pb-4">
            <h2 className="text-xl font-semibold text-gray-900">{post.title}</h2>
            <p className="mt-1 text-sm text-gray-500">
                By {post.author?.displayName}
                {post.publishedAt && (
                    <>
                        {" · "}
                        <time dateTime={post.publishedAt}>{formatPublishDate(post.publishedAt)}</time>
                    </>
                )}
            </p>
            <p className="mt-1 text-gray-600 line-clamp-3">{post.body}</p>
        </li>
    );
}
