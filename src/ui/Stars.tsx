export function Stars({ count }: { count: number }) {
  return (
    <span className="stars" role="img" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((star) => (
        <span key={star} data-earned={star <= count}>
          ★
        </span>
      ))}
    </span>
  )
}
