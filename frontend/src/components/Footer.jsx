export default function Footer() {
  return (
    <footer className="border-t bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 text-sm text-neutral-500 flex justify-between flex-wrap gap-4">
        <p>© {new Date().getFullYear()} Aurea. All rights reserved.</p>
        <p>Built with MERN — MongoDB, Express, React, Node.</p>
      </div>
    </footer>
  );
}
