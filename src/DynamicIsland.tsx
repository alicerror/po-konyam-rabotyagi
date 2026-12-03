/** Decorative companion walking along the top edge of the island. */
export function DynamicIsland() {
  return (
    <div className="dynamic-island" aria-hidden="true">
      <span className="island-rider-track">
        <span className="island-rider-facing">
          <span className="island-rider-sprite" />
        </span>
      </span>
    </div>
  );
}
